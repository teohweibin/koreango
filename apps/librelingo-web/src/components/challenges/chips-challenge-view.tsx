'use client'

import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import { deterministicShuffle, normalizeAnswerText } from '@/lib/answer-check'
import type { ChipsChallenge } from '@/lib/types'

type ChipItem = {
    id: string
    label: string
}

type Props = {
    challenge: ChipsChallenge
    languageCode: string
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function ChipsChallengeView({
    challenge,
    languageCode,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const initialPool = useMemo<ChipItem[]>(
        () =>
            deterministicShuffle(
                challenge.chips.map((label, index) => ({
                    id: `${challenge.id}-chip-${index}-${label}`,
                    label,
                })),
                challenge.id
            ),
        [challenge.chips, challenge.id]
    )

    const [availableChips, setAvailableChips] =
        useState<ChipItem[]>(initialPool)
    const [selectedChips, setSelectedChips] = useState<ChipItem[]>([])
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()
    const [activeDefinition, setActiveDefinition] = useState<
        string | undefined
    >()

    const handleSelectFromPool = (chip: ChipItem) => {
        if (submitted) {
            return
        }
        setAvailableChips((previous) =>
            previous.filter((item) => item.id !== chip.id)
        )
        setSelectedChips((previous) => [...previous, chip])
    }

    const handleRemoveFromAnswer = (chip: ChipItem) => {
        if (submitted) {
            return
        }
        setSelectedChips((previous) =>
            previous.filter((item) => item.id !== chip.id)
        )
        setAvailableChips((previous) => [...previous, chip])
    }

    const handleReset = () => {
        if (submitted) {
            return
        }
        setAvailableChips(initialPool)
        setSelectedChips([])
    }

    const handleSubmit = () => {
        if (selectedChips.length === 0 || submitted) {
            return
        }
        const userSentence = normalizeAnswerText(
            selectedChips.map((chip) => chip.label).join(' ')
        )
        const isCorrect = challenge.solutions.some(
            (solution) =>
                normalizeAnswerText(solution.join(' ')) === userSentence
        )
        setCorrect(isCorrect)
        setSubmitted(true)
        onResult(isCorrect)
    }

    const promptText = challenge.phrase.map((token) => token.word).join(' ')
    const koreanAudioText = challenge.translatesToSourceLanguage
        ? promptText
        : challenge.formattedSolution

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
                    题型 3 · 词句重组 Word Order
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {challenge.translatesToSourceLanguage
                        ? 'Arrange into English'
                        : '将词块重组成正确的韩语句子'}
                </h2>
            </div>

            <div className="rounded-2xl border bg-slate-50 p-4 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {challenge.phrase.map((token, index) => (
                        <button
                            key={`${token.word}-${index}`}
                            type="button"
                            onClick={() =>
                                setActiveDefinition(
                                    `${token.word} → ${token.definition.replaceAll('\n', ' / ')}`
                                )
                            }
                            className="rounded-lg border border-transparent px-2 py-1 text-lg font-semibold text-slate-900 underline decoration-dotted decoration-slate-400 underline-offset-4 hover:border-slate-200 hover:bg-white"
                        >
                            {token.word}
                        </button>
                    ))}
                </div>
                {activeDefinition ? (
                    <p className="mt-2 text-xs font-medium text-emerald-700">
                        💡 {activeDefinition}
                    </p>
                ) : (
                    <p className="mt-2 text-xs text-slate-400">
                        Tip: 点击上方任意单词可查看词典释义
                    </p>
                )}

                {languageCode === 'ko' &&
                (challenge.translatesToSourceLanguage || submitted) ? (
                    <div className="mt-3 flex justify-center">
                        <AudioPlayButton
                            text={koreanAudioText}
                            languageCode={languageCode}
                            label="朗读韩语句子"
                            size="sm"
                        />
                    </div>
                ) : undefined}
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Your sentence
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={submitted || selectedChips.length === 0}
                        onClick={handleReset}
                        className="h-7 gap-1 px-2 text-xs text-slate-500"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset
                    </Button>
                </div>
                <div className="flex min-h-[4.25rem] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-3">
                    {selectedChips.length === 0 ? (
                        <span className="text-sm text-slate-400">
                            Tap chips below in order...
                        </span>
                    ) : (
                        selectedChips.map((chip) => (
                            <Button
                                key={chip.id}
                                type="button"
                                variant="secondary"
                                disabled={submitted}
                                onClick={() => handleRemoveFromAnswer(chip)}
                                className="h-10 border border-emerald-300 bg-emerald-50 px-3.5 text-base font-semibold text-emerald-900 hover:bg-emerald-100"
                            >
                                {chip.label}
                            </Button>
                        ))
                    )}
                </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2 rounded-xl bg-slate-50 p-3">
                {availableChips.map((chip) => (
                    <Button
                        key={chip.id}
                        type="button"
                        variant="outline"
                        disabled={submitted}
                        onClick={() => handleSelectFromPool(chip)}
                        className="h-10 bg-white px-3.5 text-base font-medium shadow-sm hover:border-emerald-400 hover:bg-emerald-50"
                    >
                        {chip.label}
                    </Button>
                ))}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={selectedChips.length > 0}
                correctAnswerText={challenge.formattedSolution}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
