'use client'

import type { User } from '@supabase/supabase-js'
import {
    createContext,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import {
    clearLocalLearningState,
    getLocalLearningKeys,
    isSessionStorageKey,
    LEARNING_STORAGE_EVENT,
    mergeLearningValue,
    SYNC_OWNER_KEY,
    type LearningStorageChangeDetail,
} from '@/lib/progress-storage'
import {
    getSupabaseBrowserClient,
    isCloudSyncConfigured,
} from '@/lib/supabase-browser'

type CloudSyncContextValue = {
    configured: boolean
    user?: User
    isLoading: boolean
    syncNow: () => Promise<void>
    signOut: () => Promise<void>
}

export const CloudSyncContext = createContext<CloudSyncContextValue>({
    configured: false,
    isLoading: true,
    syncNow: async () => {},
    signOut: async () => {},
})

const UPLOAD_DELAY_MS = 800

export default function CloudSyncProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const configured = isCloudSyncConfigured()
    const [user, setUser] = useState<User>()
    const [isLoading, setIsLoading] = useState(configured)

    const userReference = useRef<User>()
    // The account whose cloud state has been restored into this tab.
    const restoredUserIdReference = useRef<string>()
    // Every cloud read and write runs one at a time, in order.
    const queueReference = useRef<Promise<void>>(Promise.resolve())
    const pendingRemovalsReference = useRef<Record<string, true>>({})
    const uploadTimerReference = useRef<ReturnType<typeof setTimeout>>()

    const enqueue = useCallback((task: () => Promise<void>) => {
        const next = queueReference.current
            .then(task)
            .catch((error: unknown) => {
                console.error('Cloud progress sync failed', error)
            })
        queueReference.current = next
        return next
    }, [])

    const pushLocalState = useCallback(async (activeUser: User) => {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) return

        const removedKeys = Object.keys(
            pendingRemovalsReference.current
        ).filter((key) => window.localStorage.getItem(key) === null)
        pendingRemovalsReference.current = {}
        if (removedKeys.length > 0) {
            const { error } = await supabase
                .from('learning_state')
                .delete()
                .eq('user_id', activeUser.id)
                .in('storage_key', removedKeys)
            if (error) {
                for (const key of removedKeys) {
                    pendingRemovalsReference.current[key] = true
                }
                console.error('Unable to remove learning progress', error)
            }
        }

        const state = getLocalLearningKeys().map((key) => ({
            user_id: activeUser.id,
            storage_key: key,
            value: window.localStorage.getItem(key) ?? '',
        }))
        if (state.length === 0) return

        const { error } = await supabase
            .from('learning_state')
            .upsert(state, { onConflict: 'user_id,storage_key' })
        if (error) console.error('Unable to sync learning progress', error)
    }, [])

    const restoreFromCloud = useCallback(
        async (activeUser: User) => {
            const supabase = getSupabaseBrowserClient()
            if (!supabase) return

            const owner = window.localStorage.getItem(SYNC_OWNER_KEY)
            if (owner && owner !== activeUser.id) {
                // This browser holds another account's progress.
                clearLocalLearningState()
            }

            const { data, error } = await supabase
                .from('learning_state')
                .select('storage_key, value')
                .eq('user_id', activeUser.id)
            if (error) {
                console.error('Unable to restore learning progress', error)
                return
            }

            const remoteKeys = new Set<string>()
            for (const item of data ?? []) {
                remoteKeys.add(item.storage_key)
                const localValue = window.localStorage.getItem(item.storage_key)
                window.localStorage.setItem(
                    item.storage_key,
                    localValue === null
                        ? item.value
                        : mergeLearningValue(
                              item.storage_key,
                              localValue,
                              item.value
                          )
                )
            }

            if (owner === activeUser.id) {
                // A session this browser already synced but the cloud no
                // longer has was finished on another device.
                for (const key of getLocalLearningKeys()) {
                    if (isSessionStorageKey(key) && !remoteKeys.has(key)) {
                        window.localStorage.removeItem(key)
                    }
                }
            }

            window.localStorage.setItem(SYNC_OWNER_KEY, activeUser.id)
            // Upload merged values and anything only this browser had.
            await pushLocalState(activeUser)
        },
        [pushLocalState]
    )

    useEffect(() => {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) {
            setIsLoading(false)
            return
        }

        const { data: listener } = supabase.auth.onAuthStateChange(
            (event, session) => {
                const nextUser = session?.user
                userReference.current = nextUser
                setUser(nextUser)

                if (!nextUser) {
                    // Keep local data on a passive sign-out; the owner marker
                    // stops it leaking into a different account later.
                    restoredUserIdReference.current = undefined
                    if (event === 'INITIAL_SESSION') setIsLoading(false)
                    return
                }

                // TOKEN_REFRESHED and repeated SIGNED_IN events for the same
                // learner must not restore again.
                if (restoredUserIdReference.current === nextUser.id) return
                restoredUserIdReference.current = nextUser.id
                setIsLoading(true)
                // Run Supabase queries outside the auth callback.
                setTimeout(() => {
                    void enqueue(() => restoreFromCloud(nextUser)).finally(() =>
                        setIsLoading(false)
                    )
                }, 0)
            }
        )
        return () => listener.subscription.unsubscribe()
    }, [enqueue, restoreFromCloud])

    const syncNow = useCallback(async () => {
        clearTimeout(uploadTimerReference.current)
        const activeUser = userReference.current
        if (activeUser) await enqueue(() => pushLocalState(activeUser))
    }, [enqueue, pushLocalState])

    useEffect(() => {
        const handleChange = (event: Event) => {
            const { detail } = event as CustomEvent<LearningStorageChangeDetail>
            if (!userReference.current) return
            if (detail?.removed)
                pendingRemovalsReference.current[detail.key] = true
            clearTimeout(uploadTimerReference.current)
            uploadTimerReference.current = setTimeout(
                () => void syncNow(),
                UPLOAD_DELAY_MS
            )
        }
        window.addEventListener(LEARNING_STORAGE_EVENT, handleChange)
        return () => {
            window.removeEventListener(LEARNING_STORAGE_EVENT, handleChange)
            clearTimeout(uploadTimerReference.current)
        }
    }, [syncNow])

    const signOut = useCallback(async () => {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) return
        setIsLoading(true)
        try {
            await syncNow()
            const { error } = await supabase.auth.signOut()
            if (error) {
                console.error('Unable to sign out', error)
                return
            }
            // Leave nothing of this learner behind on a shared browser.
            clearLocalLearningState()
        } finally {
            setIsLoading(false)
        }
    }, [syncNow])

    const value = useMemo(
        () => ({ configured, user, isLoading, syncNow, signOut }),
        [configured, isLoading, signOut, syncNow, user]
    )

    return (
        <CloudSyncContext.Provider value={value}>
            {children}
        </CloudSyncContext.Provider>
    )
}
