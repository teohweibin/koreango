'use client'

import { useState } from 'react'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import SpecialCharactersBar from '@/components/special-characters-bar'
import { evaluateTextAnswer } from '@/lib/answer-check'
import type { ShortInputChallenge } from '@/lib/types'

type Props = {
    challenge: ShortInputChallenge
    languageName: string
    languageCode: string
    specialCharacters: string[]
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function ShortInputChallengeView({
    challenge,
    languageName,
    languageCode,
    specialCharacters,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const [answer, setAnswer] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()
    const [suggestion, setSuggestion] = useState('')
    const [activeDefinition, setActiveDefinition] = useState<
        string | undefined
    >()

    const handleSubmit = () => {
        if (!answer.trim() || submitted) {
            return
        }
        const evaluation = evaluateTextAnswer(
            answer,
            challenge.formInTargetLanguage,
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
                <span className="inline-block rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
                    Vocabulary Input · 词汇输入
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    Write in {languageName}
                </h2>
            </div>

            <div className="rounded-2xl border bg-slate-50 p-5 text-center">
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
                            className="rounded-lg px-2 py-1 text-xl font-bold text-slate-900 underline decoration-dotted decoration-slate-400 underline-offset-4 hover:bg-white"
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
                        Tap a word to preview its dictionary hint
                    </p>
                )}
                {submitted && languageCode === 'ko' ? (
                    <div className="mt-3 flex justify-center">
                        <AudioPlayButton
                            text={challenge.formInTargetLanguage[0]}
                            languageCode={languageCode}
                            label="朗读标准答案"
                            size="sm"
                        />
                    </div>
                ) : undefined}
            </div>

            <div className="space-y-3">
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
                    placeholder="여기에 입력하세요..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-medium text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100"
                />

                <SpecialCharactersBar
                    characters={specialCharacters}
                    disabled={submitted}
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
                correctAnswerText={challenge.formInTargetLanguage.join(' / ')}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
