'use client'

import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function ThemeToggle() {
    const [isDark, setIsDark] = useState(false)

    useEffect(() => {
        const storedTheme = window.localStorage.getItem('librelingo-theme')
        const prefersDark = window.matchMedia(
            '(prefers-color-scheme: dark)'
        ).matches
        const dark = storedTheme ? storedTheme === 'dark' : prefersDark
        document.documentElement.classList.toggle('dark', dark)
        setIsDark(dark)
    }, [])

    const toggleTheme = () => {
        const nextTheme = !isDark
        document.documentElement.classList.toggle('dark', nextTheme)
        window.localStorage.setItem(
            'librelingo-theme',
            nextTheme ? 'dark' : 'light'
        )
        setIsDark(nextTheme)
    }

    return (
        <button
            type="button"
            onClick={toggleTheme}
            className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-200 border-b-4 bg-white text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 dark:border-slate-600 dark:bg-slate-800 dark:text-yellow-300"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
        >
            {isDark ? (
                <Sun className="h-5 w-5" />
            ) : (
                <Moon className="h-5 w-5" />
            )}
        </button>
    )
}
