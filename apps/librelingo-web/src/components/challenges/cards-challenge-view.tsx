'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import { deterministicShuffle } from '@/lib/answer-check'
import type { CardsChallenge, Challenge } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
    challenge: CardsChallenge
    allChallenges: Challenge[]
    languageCode: string
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function CardsChallengeView({
    challenge,
    allChallenges,
    languageCode,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const [selectedCard, setSelectedCard] = useState<string | undefined>()
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()

    const cards = useMemo(() => {
        const distractors: CardsChallenge[] = []
        const seen = new Set<string>([challenge.formInTargetLanguage])
        const pool = deterministicShuffle(
            allChallenges.filter(
                (item): item is CardsChallenge =>
                    item.type === 'cards' && item.id !== challenge.id
            ),
            challenge.id
        )
        for (const candidate of pool) {
            if (!seen.has(candidate.formInTargetLanguage)) {
                seen.add(candidate.formInTargetLanguage)
                distractors.push(candidate)
            }
            if (distractors.length >= 3) {
                break
            }
        }
        return deterministicShuffle(
            [challenge, ...distractors],
            `${challenge.id}-cards`
        )
    }, [allChallenges, challenge])

    const handleSubmit = () => {
        if (!selectedCard || submitted) {
            return
        }
        const isCorrect = selectedCard === challenge.formInTargetLanguage
        setCorrect(isCorrect)
        setSubmitted(true)
        onResult(isCorrect)
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                    Flashcard · 词卡匹配
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    Select the card for{' '}
                    <span className="text-emerald-700">
                        “{challenge.meaningInSourceLanguage}”
                    </span>
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {cards.map((card) => {
                    const isSelected =
                        selectedCard === card.formInTargetLanguage
                    const isAnswer =
                        card.formInTargetLanguage ===
                        challenge.formInTargetLanguage
                    return (
                        <div
                            key={card.id}
                            className={cn(
                                'flex items-center justify-between gap-2 rounded-2xl border bg-white p-3 shadow-sm transition-all',
                                !submitted &&
                                    isSelected &&
                                    'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500',
                                submitted &&
                                    isAnswer &&
                                    'border-emerald-600 bg-emerald-100',
                                submitted &&
                                    isSelected &&
                                    !isAnswer &&
                                    'border-rose-500 bg-rose-100'
                            )}
                        >
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={submitted}
                                onClick={() =>
                                    setSelectedCard(card.formInTargetLanguage)
                                }
                                className="h-auto flex-1 justify-start py-2 text-left text-lg font-bold text-slate-900 hover:bg-transparent"
                            >
                                {card.formInTargetLanguage}
                            </Button>
                            {languageCode === 'ko' ? (
                                <AudioPlayButton
                                    text={card.formInTargetLanguage}
                                    languageCode={languageCode}
                                    size="sm"
                                />
                            ) : undefined}
                        </div>
                    )
                })}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(selectedCard)}
                correctAnswerText={challenge.formInTargetLanguage}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
