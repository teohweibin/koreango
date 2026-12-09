'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import SpecialCharactersBar from '@/components/special-characters-bar'
import { evaluateTextAnswer } from '@/lib/answer-check'
import type { PictureNamingChallenge } from '@/lib/types'

type Props = {
    challenge: PictureNamingChallenge
    specialCharacters: string[]
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function PictureNamingChallengeView({
    challenge,
    specialCharacters,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const [answer, setAnswer] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()
    const [suggestion, setSuggestion] = useState('')

    const handleSubmit = () => {
        if (!answer.trim() || submitted) return
        const evaluation = evaluateTextAnswer(
            answer,
            challenge.acceptedAnswers,
            true
        )
        setCorrect(evaluation.correct)
        setSuggestion(evaluation.suggestion)
        setSubmitted(true)
        onResult(evaluation.correct)
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-violet-100 px-3 py-0.5 text-xs font-semibold text-violet-800 dark:border dark:border-[#6c71c4] dark:bg-[#002b36] dark:text-[#eee8d5]">
                    题型 7 · 看图写物品名称 Picture Naming
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-[#eee8d5] sm:text-2xl">
                    {challenge.prompt}
                </h2>
                <p className="text-sm text-slate-500 dark:text-[#93a1a1]">
                    看图后用韩语 typing 出物品或地点的名称。
                </p>
            </div>

            <div className="rounded-3xl border-2 border-violet-200 bg-violet-50 p-6 text-center shadow-sm dark:border-[#6c71c4] dark:bg-[#073642]">
                <div aria-label={challenge.objectLabel} className="text-8xl">
                    {challenge.emoji}
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-[#93a1a1]">
                    What is this in Korean?
                </p>
                {challenge.hint ? (
                    <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-[#93a1a1]">
                        💡 {challenge.hint}
                    </p>
                ) : undefined}
            </div>

            <div className="space-y-3">
                <input
                    type="text"
                    aria-label="Korean answer"
                    value={answer}
                    disabled={submitted}
                    onChange={(event) => setAnswer(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key !== 'Enter') return
                        event.preventDefault()
                        if (submitted) onContinue()
                        else handleSubmit()
                    }}
                    placeholder="예: 커피"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-medium text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100 dark:border-[#586e75] dark:disabled:bg-[#073642] dark:bg-[#002b36] dark:text-[#eee8d5]"
                />
                <SpecialCharactersBar
                    characters={specialCharacters}
                    onInsert={(character) =>
                        setAnswer((previous) => previous + character)
                    }
                />
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(answer.trim())}
                suggestion={suggestion}
                correctAnswerText={challenge.acceptedAnswers[0]}
                explanation={`Picture: ${challenge.objectLabel}. Answer in Korean: ${challenge.acceptedAnswers[0]}.`}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
