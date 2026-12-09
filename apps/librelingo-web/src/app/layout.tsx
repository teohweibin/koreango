import './globals.css'
import type { Metadata } from 'next'
import ThemeToggle from '@/components/theme-toggle'
import CloudSyncControl from '@/components/cloud-sync-control'
import CloudSyncProvider from '@/components/cloud-sync-provider'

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
            <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased dark:bg-[#1b2520] dark:text-[#edf2e8]">
                <CloudSyncProvider>
                    <div className="container px-0 sm:px-4">{children}</div>
                    <CloudSyncControl />
                    <ThemeToggle />
                </CloudSyncProvider>
            </body>
        </html>
    )
}
