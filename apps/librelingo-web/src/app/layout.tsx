import './globals.css'
import type { Metadata } from 'next'
import ThemeToggle from '@/components/theme-toggle'

export const metadata: Metadata = {
    title: 'LibreLingo',
    description: 'LibreLingo is an open source language-learning platform',
}

type RootLayoutProps = {
    children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head />
            <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
                <div className="container px-0 sm:px-4">{children}</div>
                <ThemeToggle />
            </body>
        </html>
    )
}
