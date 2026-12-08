'use client'

import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { playCourseAudio } from '@/lib/audio'
import { cn } from '@/lib/utils'

type Props = {
    text: string
    languageCode: string
    audioId?: string
    hasLocalAudio?: boolean
    label?: string
    size?: 'sm' | 'default' | 'lg'
    className?: string
    rate?: number
}

export default function AudioPlayButton({
    text,
    languageCode,
    audioId,
    hasLocalAudio = false,
    label,
    size = 'default',
    className,
    rate = 0.85,
}: Props) {
    const [speaking, setSpeaking] = useState(false)

    const handlePlay = () => {
        playCourseAudio({
            text,
            languageCode,
            audioId,
            hasLocalAudio,
            rate,
            onStart: () => setSpeaking(true),
            onEnd: () => setSpeaking(false),
        })
    }

    return (
        <Button
            type="button"
            variant="outline"
            size={size}
            onClick={handlePlay}
            aria-label={label ?? `Listen to ${text}`}
            className={cn(
                'gap-2 border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 hover:text-emerald-900',
                speaking && 'ring-2 ring-emerald-500 animate-pulse',
                className
            )}
        >
            <Volume2 className="h-4 w-4 shrink-0" />
            {label ? <span>{label}</span> : undefined}
        </Button>
    )
}
