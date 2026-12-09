'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Play, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import { deterministicShuffle } from '@/lib/answer-check'
import { playDialogueSequence } from '@/lib/audio'
import type { DialogueLine, DialogueOrderChallenge } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
    challenge: DialogueOrderChallenge
    languageCode: string
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

function getShuffledOrder(lines: DialogueLine[], seed: string): DialogueLine[] {
    if (lines.length <= 1) {
        return lines
    }
    let attempt = deterministicShuffle(lines, seed)
    const isAlreadyOrdered = attempt.every(
        (line, index) => line.id === lines[index].id
    )
    if (isAlreadyOrdered) {
        attempt = [...lines.slice(1), lines[0]]
    }
    return attempt
}

export default function DialogueOrderChallengeView({
    challenge,
    languageCode,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const initialLines = useMemo(
        () => getShuffledOrder(challenge.lines, challenge.id),
        [challenge.id, challenge.lines]
    )

    const [orderedLines, setOrderedLines] =
        useState<DialogueLine[]>(initialLines)
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()
    const [showTranslations, setShowTranslations] = useState(false)
    const [playingIndex, setPlayingIndex] = useState<number | undefined>()
    const [stopSequence, setStopSequence] = useState<(() => void) | undefined>()

    const moveLine = (fromIndex: number, direction: -1 | 1) => {
        if (submitted) {
            return
        }
        const targetIndex = fromIndex + direction
        if (targetIndex < 0 || targetIndex >= orderedLines.length) {
            return
        }
        setOrderedLines((previous) => {
            const updated = [...previous]
            const currentItem = updated[fromIndex]
            updated[fromIndex] = updated[targetIndex]
            updated[targetIndex] = currentItem
            return updated
        })
    }

    const handleReset = () => {
        if (submitted) {
            return
        }
        setOrderedLines(
            getShuffledOrder(challenge.lines, `${challenge.id}-reset`)
        )
    }

    const handleTogglePlayAll = () => {
        if (playingIndex !== undefined && stopSequence) {
            stopSequence()
            setStopSequence(undefined)
            setPlayingIndex(undefined)
            return
        }
        const linesToSpeak = (submitted ? challenge.lines : orderedLines).map(
            (line) => line.text
        )
        const cancel = playDialogueSequence(
            linesToSpeak,
            languageCode,
            0.85,
            (activeIndex) => {
                setPlayingIndex(activeIndex)
                if (activeIndex === undefined) {
                    setStopSequence(undefined)
                }
            }
        )
        setStopSequence(() => cancel)
    }

    const handleSubmit = () => {
        if (submitted) {
            return
        }
        const isCorrect = orderedLines.every(
            (line, index) => line.id === challenge.lines[index].id
        )
        setCorrect(isCorrect)
        setSubmitted(true)
        setShowTranslations(true)
        onResult(isCorrect)
    }

    const correctOrderDisplay = challenge.lines
        .map((line, index) => `${index + 1}. [${line.speaker}] ${line.text}`)
        .join(' → ')

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-orange-100 px-3 py-0.5 text-xs font-semibold text-orange-800">
                    题型 7 · 对话排序 Dialogue Ordering
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {challenge.prompt}
                </h2>
                <p className="text-sm text-slate-600">{challenge.context}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleTogglePlayAll}
                    className="gap-1.5 border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                >
                    {playingIndex === undefined ? (
                        <>
                            <Play className="h-3.5 w-3.5" />
                            <span>按当前顺序连播对话</span>
                        </>
                    ) : (
                        <>
                            <Square className="h-3.5 w-3.5" />
                            <span>停止连播</span>
                        </>
                    )}
                </Button>

                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowTranslations((value) => !value)}
                        className="text-xs text-slate-600"
                    >
                        {showTranslations ? '隐藏翻译' : '显示英文辅助'}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={submitted}
                        onClick={handleReset}
                        className="gap-1 text-xs text-slate-500"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Shuffle
                    </Button>
                </div>
            </div>

            <div className="space-y-2.5">
                {orderedLines.map((line, index) => {
                    const isLineInRightSpot =
                        submitted && challenge.lines[index]?.id === line.id
                    return (
                        <div
                            key={line.id}
                            className={cn(
                                'flex items-center justify-between gap-3 rounded-xl border bg-white p-3.5 shadow-sm transition-all',
                                playingIndex === index &&
                                    'ring-2 ring-emerald-500 bg-emerald-50/40',
                                submitted &&
                                    isLineInRightSpot &&
                                    'border-emerald-400 bg-emerald-50/60',
                                submitted &&
                                    !isLineInRightSpot &&
                                    'border-rose-300 bg-rose-50/60'
                            )}
                        >
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                                    {index + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                                            {line.speaker}
                                        </span>
                                        <p className="text-base font-semibold text-slate-900">
                                            {line.text}
                                        </p>
                                    </div>
                                    {showTranslations ? (
                                        <p className="mt-1 text-xs text-slate-500">
                                            {line.translation}
                                        </p>
                                    ) : undefined}
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                                <AudioPlayButton
                                    text={line.text}
                                    languageCode={languageCode}
                                    size="sm"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={submitted || index === 0}
                                    onClick={() => moveLine(index, -1)}
                                    aria-label={`Move line ${index + 1} up`}
                                    className="h-9 w-9 p-0"
                                >
                                    <ArrowUp className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        submitted ||
                                        index === orderedLines.length - 1
                                    }
                                    onClick={() => moveLine(index, 1)}
                                    aria-label={`Move line ${index + 1} down`}
                                    className="h-9 w-9 p-0"
                                >
                                    <ArrowDown className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )
                })}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit
                submitLabel="Verify Order"
                correctAnswerText={correctOrderDisplay}
                explanation={challenge.explanation}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
