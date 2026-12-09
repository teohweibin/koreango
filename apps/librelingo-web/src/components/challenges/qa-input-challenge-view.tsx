'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import SpecialCharactersBar from '@/components/special-characters-bar'
import { deterministicShuffle, evaluateTextAnswer } from '@/lib/answer-check'
import type { QaInputChallenge } from '@/lib/types'

type Props = {
    challenge: QaInputChallenge
    languageCode: string
    specialCharacters: string[]
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function QaInputChallengeView({
    challenge,
    languageCode,
    specialCharacters,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const [inputMode, setInputMode] = useState<'typing' | 'chips'>('typing')
    const [answer, setAnswer] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()
    const [suggestion, setSuggestion] = useState('')

    const shuffledChips = useMemo(
        () => deterministicShuffle(challenge.chips, challenge.id),
        [challenge.chips, challenge.id]
    )

    const isAskMode = challenge.mode === 'ask'

    const handleSubmit = () => {
        if (!answer.trim() || submitted) {
            return
        }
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

    const handleAddChip = (chip: string) => {
        if (submitted) {
            return
        }
        setAnswer((previous) =>
            previous.trim() ? `${previous.trim()} ${chip}` : chip
        )
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-800">
                    {isAskMode
                        ? '题型 4 · 根据答案写问句 Write Question'
                        : '题型 5 · 根据问题写答句 Write Answer'}
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {challenge.prompt}
                </h2>
            </div>

            <div className="rounded-2xl border bg-slate-50 p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            {isAskMode
                                ? 'Given Answer (已知答句)'
                                : 'Given Question (已知问句)'}
                        </p>
                        <p className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                            {challenge.givenText}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-600">
                            {challenge.givenTranslation}
                        </p>
                    </div>
                    <AudioPlayButton
                        text={challenge.givenText}
                        languageCode={languageCode}
                        label="朗读"
                    />
                </div>
                {challenge.hint ? (
                    <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-slate-600">
                        💡 Hint: {challenge.hint}
                    </p>
                ) : undefined}
            </div>

            <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                    Input Mode:
                </span>
                <div className="inline-flex rounded-lg border bg-slate-100 p-0.5">
                    <button
                        type="button"
                        onClick={() => setInputMode('typing')}
                        className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                            inputMode === 'typing'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600'
                        }`}
                    >
                        自由输入 Typing
                    </button>
                    <button
                        type="button"
                        onClick={() => setInputMode('chips')}
                        className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                            inputMode === 'chips'
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-600'
                        }`}
                    >
                        词块模式 Word Blocks
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={answer}
                        disabled={submitted}
                        onChange={(event) => setAnswer(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault()
                                if (submitted) {
                                    onContinue()
                                } else {
                                    handleSubmit()
                                }
                            }
                        }}
                        placeholder={
                            isAskMode
                                ? '예: 한국어를 공부해요?'
                                : '예: 친구를 만나요.'
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-medium text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100"
                    />
                    {answer && !submitted ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setAnswer('')}
                            className="shrink-0"
                        >
                            Clear
                        </Button>
                    ) : undefined}
                </div>

                {inputMode === 'typing' ? (
                    <SpecialCharactersBar
                        characters={specialCharacters}
                        disabled={submitted}
                        onInsert={(character) =>
                            setAnswer((previous) => previous + character)
                        }
                    />
                ) : (
                    <div className="flex flex-wrap gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                        {shuffledChips.map((chip, index) => (
                            <Button
                                key={`${chip}-${index}`}
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={submitted}
                                onClick={() => handleAddChip(chip)}
                                className="bg-white font-medium hover:bg-emerald-50"
                            >
                                {chip}
                            </Button>
                        ))}
                    </div>
                )}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(answer.trim())}
                suggestion={suggestion}
                correctAnswerText={challenge.acceptedAnswers
                    .slice(0, 3)
                    .join(' / ')}
                explanation={`${challenge.explanation} (Accepted: ${challenge.acceptedAnswers.slice(0, 3).join(' / ')})`}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
