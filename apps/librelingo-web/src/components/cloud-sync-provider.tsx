'use client'

import type { User } from '@supabase/supabase-js'
import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import {
    isLearningStorageKey,
    LEARNING_STORAGE_EVENT,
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
}

export const CloudSyncContext = createContext<CloudSyncContextValue>({
    configured: false,
    isLoading: true,
    syncNow: async () => {},
})

function getLocalLearningState() {
    return Array.from({ length: window.localStorage.length }, (_, index) =>
        window.localStorage.key(index)
    )
        .filter((key): key is string =>
            Boolean(key && isLearningStorageKey(key))
        )
        .map((key) => ({ key, value: window.localStorage.getItem(key) ?? '' }))
}

async function saveLocalLearningState(activeUser: User) {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    const state = getLocalLearningState()
    if (state.length === 0) return

    const { error } = await supabase.from('learning_state').upsert(
        state.map((item) => ({
            user_id: activeUser.id,
            storage_key: item.key,
            value: item.value,
        })),
        { onConflict: 'user_id,storage_key' }
    )
    if (error) console.error('Unable to sync learning progress', error)
}

export default function CloudSyncProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const configured = isCloudSyncConfigured()
    const [user, setUser] = useState<User>()
    const [isLoading, setIsLoading] = useState(configured)

    const syncNow = useCallback(async () => {
        if (user) await saveLocalLearningState(user)
    }, [user])

    const restoreOrSync = useCallback(async (activeUser: User) => {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) return

        const { data, error } = await supabase
            .from('learning_state')
            .select('storage_key, value')
            .eq('user_id', activeUser.id)
        if (error) {
            console.error('Unable to restore learning progress', error)
            return
        }

        const localKeys = new Set(
            getLocalLearningState().map((item) => item.key)
        )
        for (const item of data ?? []) {
            if (!localKeys.has(item.storage_key)) {
                window.localStorage.setItem(item.storage_key, item.value)
            }
        }
        await saveLocalLearningState(activeUser)
    }, [])

    useEffect(() => {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) {
            setIsLoading(false)
            return
        }

        const initialise = async () => {
            const {
                data: { session },
            } = await supabase.auth.getSession()
            setUser(session?.user ?? undefined)
            if (session?.user) await restoreOrSync(session.user)
            setIsLoading(false)
        }
        void initialise()

        const { data: listener } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? undefined)
                if (session?.user) void restoreOrSync(session.user)
            }
        )
        return () => listener.subscription.unsubscribe()
    }, [restoreOrSync])

    useEffect(() => {
        if (!user) return
        const handleChange = () => void syncNow()
        window.addEventListener(LEARNING_STORAGE_EVENT, handleChange)
        return () =>
            window.removeEventListener(LEARNING_STORAGE_EVENT, handleChange)
    }, [syncNow, user])

    const value = useMemo(
        () => ({ configured, user, isLoading, syncNow }),
        [configured, isLoading, syncNow, user]
    )

    return (
        <CloudSyncContext.Provider value={value}>
            {children}
        </CloudSyncContext.Provider>
    )
}
