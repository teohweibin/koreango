'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import { deterministicShuffle } from '@/lib/answer-check'
import type { Challenge, OptionsChallenge } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
    challenge: OptionsChallenge
    allChallenges: Challenge[]
    languageCode: string
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function OptionsChallengeView({
    challenge,
    allChallenges,
    languageCode,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const [selectedOption, setSelectedOption] = useState<string | undefined>()
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()

    const options = useMemo(() => {
        const distractors: string[] = []
        const seen = new Set<string>([challenge.formInTargetLanguage])
        const pool = deterministicShuffle(
            allChallenges.filter(
                (item): item is OptionsChallenge =>
                    item.type === 'options' && item.id !== challenge.id
            ),
            challenge.id
        )
        for (const candidate of pool) {
            if (!seen.has(candidate.formInTargetLanguage)) {
                seen.add(candidate.formInTargetLanguage)
                distractors.push(candidate.formInTargetLanguage)
            }
            if (distractors.length >= 3) {
                break
            }
        }
        return deterministicShuffle(
            [challenge.formInTargetLanguage, ...distractors],
            `${challenge.id}-options`
        )
    }, [allChallenges, challenge.formInTargetLanguage, challenge.id])

    const handleSubmit = () => {
        if (!selectedOption || submitted) {
            return
        }
        const isCorrect = selectedOption === challenge.formInTargetLanguage
        setCorrect(isCorrect)
        setSubmitted(true)
        onResult(isCorrect)
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                    Multiple Choice · 句意选择
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    Which of these means{' '}
                    <span className="text-emerald-700">
                        “{challenge.meaningInSourceLanguage}”
                    </span>
                    ?
                </h2>
            </div>

            <div className="space-y-2.5">
                {options.map((option) => {
                    const isSelected = selectedOption === option
                    const isAnswer = option === challenge.formInTargetLanguage
                    return (
                        <div
                            key={option}
                            className="flex items-center gap-2"
                        >
                            <Button
                                type="button"
                                variant="outline"
                                disabled={submitted}
                                onClick={() => setSelectedOption(option)}
                                className={cn(
                                    'h-14 flex-1 justify-start px-4 text-left text-base font-semibold transition-all sm:text-lg',
                                    !submitted &&
                                        isSelected &&
                                        'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500',
                                    submitted &&
                                        isAnswer &&
                                        'border-emerald-600 bg-emerald-100 text-emerald-950',
                                    submitted &&
                                        isSelected &&
                                        !isAnswer &&
                                        'border-rose-500 bg-rose-100 text-rose-950'
                                )}
                            >
                                {option}
                            </Button>
                            {languageCode === 'ko' ? (
                                <AudioPlayButton
                                    text={option}
                                    languageCode={languageCode}
                                    size="sm"
                                    className="h-14 w-12 shrink-0 p-0"
                                />
                            ) : undefined}
                        </div>
                    )
                })}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(selectedOption)}
                correctAnswerText={challenge.formInTargetLanguage}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
