'use client'

import { useContext, useState } from 'react'
import { Cloud, LogIn, LogOut, RefreshCw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CloudSyncContext } from '@/components/cloud-sync-provider'
import { getSupabaseBrowserClient } from '@/lib/supabase-browser'

export default function CloudSyncControl() {
    const { configured, isLoading, syncNow, user } =
        useContext(CloudSyncContext)
    const [isOpen, setIsOpen] = useState(false)
    const [isSignUp, setIsSignUp] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    if (!configured || isLoading) return <></>

    const close = () => {
        setIsOpen(false)
        setMessage('')
    }

    const handleEmailAuth = async (event: React.FormEvent) => {
        event.preventDefault()
        const supabase = getSupabaseBrowserClient()
        if (!supabase) return
        setIsSubmitting(true)
        setMessage('')
        const result = isSignUp
            ? await supabase.auth.signUp({ email, password })
            : await supabase.auth.signInWithPassword({ email, password })
        setIsSubmitting(false)
        if (result.error) {
            setMessage(result.error.message)
            return
        }
        setMessage(
            isSignUp
                ? 'Check your email to confirm your account, then sign in.'
                : 'Signed in — your progress is syncing.'
        )
        if (!isSignUp) setTimeout(close, 700)
    }

    const handleGoogleAuth = async () => {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) return
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.origin },
        })
        if (error) setMessage(error.message)
    }

    let emailSubmitLabel = 'Sign in'
    if (isSignUp) emailSubmitLabel = 'Create account'
    if (isSubmitting) emailSubmitLabel = 'Please wait…'

    return (
        <div className="fixed right-4 top-4 z-50">
            {user ? (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 rounded-full border-2 border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-800 shadow-sm dark:border-[#52725a] dark:bg-[#29352e] dark:text-[#d9ecd0]"
                    aria-label="Open cloud sync account menu"
                >
                    <Cloud className="h-4 w-4" />
                    Synced
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 rounded-full border-2 border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-800 shadow-sm dark:border-[#52725a] dark:bg-[#29352e] dark:text-[#d9ecd0]"
                >
                    <LogIn className="h-4 w-4" />
                    Save progress
                </button>
            )}

            {isOpen ? (
                <div className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-xl dark:border-[#52725a] dark:bg-[#29352e]">
                    <button
                        type="button"
                        onClick={close}
                        className="absolute right-3 top-3 rounded-full p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1f2d24]"
                        aria-label="Close account menu"
                    >
                        <X className="h-4 w-4" />
                    </button>
                    {user ? (
                        <div className="space-y-3 pr-5">
                            <p className="font-black text-slate-800 dark:text-white">
                                Cloud progress is on
                            </p>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                {user.email ?? 'Signed-in learner'} · Your
                                course progress and essay drafts sync across
                                devices.
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => void syncNow()}
                                    className="bg-[#58cc02] text-white hover:bg-[#76d22f]"
                                >
                                    <RefreshCw className="mr-1 h-3.5 w-3.5" />
                                    Sync now
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        void getSupabaseBrowserClient()?.auth.signOut()
                                    }
                                >
                                    <LogOut className="mr-1 h-3.5 w-3.5" />
                                    Sign out
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <form
                            className="space-y-3 pr-5"
                            onSubmit={handleEmailAuth}
                        >
                            <div>
                                <p className="font-black text-slate-800 dark:text-white">
                                    {isSignUp
                                        ? 'Create your learning account'
                                        : 'Keep your progress'}
                                </p>
                                <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    Sign in to save courses, revision and drafts
                                    across devices.
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={() => void handleGoogleAuth()}
                            >
                                Continue with Google
                            </Button>
                            <input
                                required
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="Email"
                                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-[#1f2d24]"
                            />
                            <input
                                required
                                minLength={6}
                                type="password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                placeholder="Password (6+ characters)"
                                className="w-full rounded-xl border px-3 py-2 text-sm dark:bg-[#1f2d24]"
                            />
                            {message ? (
                                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                    {message}
                                </p>
                            ) : undefined}
                            <Button
                                disabled={isSubmitting}
                                type="submit"
                                className="w-full bg-[#58cc02] text-white hover:bg-[#76d22f]"
                            >
                                {emailSubmitLabel}
                            </Button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignUp(!isSignUp)
                                    setMessage('')
                                }}
                                className="w-full text-xs font-bold text-emerald-700 dark:text-emerald-300"
                            >
                                {isSignUp
                                    ? 'Already have an account? Sign in'
                                    : 'New here? Create an account'}
                            </button>
                        </form>
                    )}
                </div>
            ) : undefined}
        </div>
    )
}
