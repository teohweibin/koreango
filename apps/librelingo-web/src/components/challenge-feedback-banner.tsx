'use client'

import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
    submitted: boolean
    correct: boolean | undefined
    canSubmit: boolean
    suggestion?: string
    correctAnswerText?: string
    explanation?: string
    onSubmit?: () => void
    onContinue: () => void
    onSkip?: () => void
    submitLabel?: string
}

export default function ChallengeFeedbackBanner({
    submitted,
    correct,
    canSubmit,
    suggestion,
    correctAnswerText,
    explanation,
    onSubmit,
    onContinue,
    onSkip,
    submitLabel = 'Check Answer',
}: Props) {
    if (!submitted) {
        return (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-slate-50 p-4">
                {onSkip ? (
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onSkip}
                        className="text-slate-600"
                    >
                        Skip
                    </Button>
                ) : (
                    <div />
                )}
                <Button
                    type="button"
                    disabled={!canSubmit}
                    onClick={onSubmit}
                    className="min-w-[140px] bg-emerald-600 text-white hover:bg-emerald-700"
                >
                    {submitLabel}
                </Button>
            </div>
        )
    }

    const isTypo = Boolean(correct && suggestion)
    let resultMessage = (
        <>
            <AlertCircle className="h-5 w-5 text-rose-600" />
            <span>아쉬워요! Incorrect</span>
        </>
    )
    if (isTypo) {
        resultMessage = (
            <>
                <Info className="h-5 w-5 text-amber-600" />
                <span>거의 맞았어요! Almost there (minor typo)</span>
            </>
        )
    } else if (correct) {
        resultMessage = (
            <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>정답입니다! Correct!</span>
            </>
        )
    }

    return (
        <div
            className={cn(
                'mt-6 rounded-xl border p-4 transition-colors',
                correct &&
                    !isTypo &&
                    'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-[#2aa198] dark:bg-[#073642] dark:text-[#eee8d5]',
                isTypo &&
                    'border-amber-300 bg-amber-50 text-amber-950 dark:border-[#b58900] dark:bg-[#073642] dark:text-[#eee8d5]',
                !correct &&
                    'border-rose-300 bg-rose-50 text-rose-950 dark:border-[#dc322f] dark:bg-[#073642] dark:text-[#eee8d5]'
            )}
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold">
                        {resultMessage}
                    </div>
                    {suggestion ? (
                        <p className="text-sm font-medium">{suggestion}</p>
                    ) : undefined}
                    {!correct && correctAnswerText ? (
                        <p className="text-sm">
                            <span className="font-semibold">
                                정답 (Answer):{' '}
                            </span>
                            {correctAnswerText}
                        </p>
                    ) : undefined}
                    {explanation ? (
                        <p className="text-sm opacity-90">{explanation}</p>
                    ) : undefined}
                </div>

                <Button
                    type="button"
                    onClick={onContinue}
                    className={cn(
                        'min-w-[140px] shrink-0 text-white',
                        correct
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-rose-600 hover:bg-rose-700'
                    )}
                >
                    Continue
                </Button>
            </div>
        </div>
    )
}
