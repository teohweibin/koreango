'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import type { ParticleClozeChallenge } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
    challenge: ParticleClozeChallenge
    languageCode: string
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function ParticleClozeChallengeView({
    challenge,
    languageCode,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const [selectedOption, setSelectedOption] = useState<string | undefined>()
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()

    const filledParticle = selectedOption ?? '___'
    const fullKoreanSentence = `${challenge.sentenceBefore}${
        challenge.answer.startsWith('(') ? '' : challenge.answer
    }${challenge.sentenceAfter}`

    const handleSubmit = () => {
        if (!selectedOption || submitted) {
            return
        }
        const isCorrect = selectedOption === challenge.answer
        setCorrect(isCorrect)
        setSubmitted(true)
        onResult(isCorrect)
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-violet-100 px-3 py-0.5 text-xs font-semibold text-violet-800">
                    题型 2 · 助词专项 Particles (을/를/이/가/에/에서)
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {challenge.prompt}
                </h2>
            </div>

            <div className="rounded-2xl border bg-slate-50 p-5 text-center shadow-sm">
                <p className="text-xl font-semibold leading-relaxed text-slate-900 sm:text-2xl">
                    <span>{challenge.sentenceBefore}</span>
                    <span
                        className={cn(
                            'mx-1 inline-flex min-w-[3.2rem] items-center justify-center rounded-lg border-2 px-2.5 py-0.5 text-lg font-bold',
                            !submitted &&
                                (selectedOption
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                    : 'border-dashed border-slate-400 bg-white text-slate-400'),
                            submitted &&
                                correct &&
                                'border-emerald-500 bg-emerald-100 text-emerald-800',
                            submitted &&
                                !correct &&
                                'border-rose-500 bg-rose-100 text-rose-800'
                        )}
                    >
                        {filledParticle}
                    </span>
                    <span>{challenge.sentenceAfter}</span>
                </p>
                <p className="mt-2 text-sm text-slate-600">
                    {challenge.translation}
                </p>
                {submitted ? (
                    <div className="mt-3 flex justify-center">
                        <AudioPlayButton
                            text={fullKoreanSentence}
                            languageCode={languageCode}
                            label="朗读完整句子"
                            size="sm"
                        />
                    </div>
                ) : undefined}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {challenge.options.map((option) => {
                    const isSelected = selectedOption === option
                    const isAnswer = option === challenge.answer
                    return (
                        <Button
                            key={option}
                            type="button"
                            variant="outline"
                            disabled={submitted}
                            onClick={() => setSelectedOption(option)}
                            className={cn(
                                'h-14 text-lg font-bold transition-all',
                                !submitted &&
                                    isSelected &&
                                    'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500',
                                submitted &&
                                    isAnswer &&
                                    'border-emerald-600 bg-emerald-100 text-emerald-900',
                                submitted &&
                                    isSelected &&
                                    !isAnswer &&
                                    'border-rose-500 bg-rose-100 text-rose-900'
                            )}
                        >
                            {option}
                        </Button>
                    )
                })}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(selectedOption)}
                correctAnswerText={challenge.answer}
                explanation={challenge.explanation}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
