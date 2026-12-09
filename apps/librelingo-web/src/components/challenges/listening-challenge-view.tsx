'use client'

import { useEffect, useMemo, useState } from 'react'
import { Volume2, Snail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import SpecialCharactersBar from '@/components/special-characters-bar'
import { deterministicShuffle, evaluateTextAnswer } from '@/lib/answer-check'
import { playCourseAudio } from '@/lib/audio'
import type { ListeningChallenge } from '@/lib/types'

type Props = {
    challenge: ListeningChallenge
    languageCode: string
    specialCharacters: string[]
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

export default function ListeningChallengeView({
    challenge,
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
    const [useChipAssist, setUseChipAssist] = useState(false)

    const wordTokens = useMemo(
        () =>
            deterministicShuffle(
                challenge.answer.split(/\s+/).filter(Boolean),
                challenge.id
            ),
        [challenge.answer, challenge.id]
    )

    const triggerAudio = (rate = 0.85) => {
        playCourseAudio({
            text: challenge.answer,
            languageCode,
            audioId: challenge.audio,
            hasLocalAudio: challenge.hasLocalAudio,
            rate,
        })
    }

    useEffect(() => {
        triggerAudio(0.85)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [challenge.id])

    const handleSubmit = () => {
        if (!answer.trim() || submitted) {
            return
        }
        const evaluation = evaluateTextAnswer(answer, [challenge.answer], true)
        setCorrect(evaluation.correct)
        setSuggestion(evaluation.suggestion)
        setSubmitted(true)
        onResult(evaluation.correct)
    }

    const handleTokenAppend = (token: string) => {
        if (submitted) {
            return
        }
        setAnswer((previous) =>
            previous.trim() ? `${previous.trim()} ${token}` : token
        )
    }

    return (
        <div className="space-y-5">
            <div className="space-y-1 text-center">
                <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-semibold text-sky-800">
                    题型 1 · 听写 Listening
                </span>
                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    Type or build what you hear
                </h2>
                <p className="text-sm text-slate-500">
                    听韩语语音并写下听到的句子（支持点击重听）
                </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 py-2">
                <Button
                    type="button"
                    size="lg"
                    onClick={() => triggerAudio(0.85)}
                    className="h-14 gap-2 rounded-2xl bg-emerald-600 px-6 text-base text-white shadow-sm hover:bg-emerald-700"
                >
                    <Volume2 className="h-5 w-5" />
                    <span>点击播放 / 重听 (0.85x)</span>
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => triggerAudio(0.68)}
                    className="h-14 gap-2 rounded-2xl px-4 text-sm"
                >
                    <Snail className="h-4 w-4" />
                    <span>慢速 0.68x</span>
                </Button>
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
                    placeholder="여기에 들리는 한국어를 입력하세요..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg font-medium text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <SpecialCharactersBar
                        characters={specialCharacters}
                        disabled={submitted}
                        onInsert={(character) =>
                            setAnswer((previous) => previous + character)
                        }
                    />
                    {wordTokens.length > 1 ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setUseChipAssist((value) => !value)}
                            className="text-xs text-emerald-700"
                        >
                            {useChipAssist
                                ? '隐藏词块提示'
                                : '切换/显示词块辅助'}
                        </Button>
                    ) : undefined}
                </div>

                {useChipAssist && wordTokens.length > 1 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                        <p className="mb-2 text-xs text-slate-500">
                            Tap word blocks to build the sentence:
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {wordTokens.map((token, index) => (
                                <Button
                                    key={`${token}-${index}`}
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    disabled={submitted}
                                    onClick={() => handleTokenAppend(token)}
                                >
                                    {token}
                                </Button>
                            ))}
                        </div>
                    </div>
                ) : undefined}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(answer.trim())}
                suggestion={suggestion}
                correctAnswerText={challenge.answer}
                explanation={`Meaning: "${challenge.meaning}"`}
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
