import './globals.css'
import type { Metadata } from 'next'
import ThemeToggle from '@/components/theme-toggle'
import CloudSyncControl from '@/components/cloud-sync-control'
import CloudSyncProvider from '@/components/cloud-sync-provider'

export const metadata: Metadata = {
    title: 'KoreanGo',
    description:
        'KoreanGo: gamified Korean practice for SNU Korean 1A (Chapters 4 & 5)',
}

type RootLayoutProps = {
    children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head />
            <body className="min-h-screen bg-[#fdf6e3] font-sans text-[#073642] antialiased dark:bg-[#002b36] dark:text-[#93a1a1]">
                <CloudSyncProvider>
                    <div className="container px-0 sm:px-4">{children}</div>
                    <CloudSyncControl />
                    <ThemeToggle />
                </CloudSyncProvider>
            </body>
        </html>
    )
}
