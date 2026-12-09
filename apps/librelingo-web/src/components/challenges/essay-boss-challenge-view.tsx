'use client'

import { useContext, useEffect, useState } from 'react'
import {
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Circle,
    Crown,
    Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import AudioPlayButton from '@/components/audio-play-button'
import ChallengeFeedbackBanner from '@/components/challenge-feedback-banner'
import type { EssayBossChallenge } from '@/lib/types'
import { cn } from '@/lib/utils'
import { notifyLearningStorageChange } from '@/lib/progress-storage'
import { CloudSyncContext } from '@/components/cloud-sync-provider'

type Props = {
    challenge: EssayBossChallenge
    languageCode: string
    onResult: (isCorrect: boolean) => void
    onContinue: () => void
    onSkip: () => void
}

const STARTER_CHIPS = [
    '저는 매일 ',
    '도서관에서 ',
    '공원에서 ',
    '카페에서 ',
    '공부하고 ',
    '밥을 먹고 ',
    '커피 한 잔을 ',
    '친구를 만나요.',
    '제가 좋아하는 식당은 ',
    '학교 앞에 있어요.',
    '불고기가 정말 맛있어요.',
    '김치찌개는 조금 매워요.',
    '비빔밥 두 그릇 주세요.',
]

export default function EssayBossChallengeView({
    challenge,
    languageCode,
    onResult,
    onContinue,
    onSkip,
}: Props) {
    const { isLoading: isCloudSyncLoading } = useContext(CloudSyncContext)
    const storageKey = `librelingo-essay-draft-${challenge.id}`
    const [essayText, setEssayText] = useState('')
    const [showSample, setShowSample] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [correct, setCorrect] = useState<boolean | undefined>()
    const [manualChecks, setManualChecks] = useState<Record<string, boolean>>(
        {}
    )

    useEffect(() => {
        if (isCloudSyncLoading || typeof window === 'undefined') {
            return
        }
        const saved = window.localStorage.getItem(storageKey)
        if (saved) {
            setEssayText(saved)
        }
    }, [isCloudSyncLoading, storageKey])

    const handleChange = (value: string) => {
        setEssayText(value)
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(storageKey, value)
            notifyLearningStorageChange(storageKey)
        }
    }

    const totalChars = essayText.length
    const charsWithoutSpaces = essayText.replaceAll(/\s+/g, '').length
    const isInTargetRange =
        totalChars >= challenge.minChars && totalChars <= challenge.maxChars

    const progressPercent = Math.min(
        100,
        Math.round((totalChars / challenge.maxChars) * 100)
    )
    let rangeClass = 'bg-slate-100 text-slate-700'
    let progressClass = 'bg-sky-500'
    if (isInTargetRange) {
        rangeClass = 'bg-emerald-100 text-emerald-800'
        progressClass = 'bg-emerald-500'
    } else if (totalChars > challenge.maxChars) {
        rangeClass = 'bg-amber-100 text-amber-800'
        progressClass = 'bg-amber-500'
    }

    const checklistResults = challenge.checklist.map((item) => {
        const autoMatched = item.keywords.some((keyword) =>
            essayText.includes(keyword)
        )
        const checked = autoMatched || Boolean(manualChecks[item.id])
        return { ...item, autoMatched, checked }
    })

    const completedCount = checklistResults.filter(
        (item) => item.checked
    ).length

    const handleSubmit = () => {
        if (!essayText.trim() || submitted) {
            return
        }
        const passed = totalChars >= challenge.minChars && completedCount >= 3
        setCorrect(passed)
        setSubmitted(true)
        onResult(passed)
    }

    return (
        <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-4 text-white shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-100">
                    <Crown className="h-4 w-4" />
                    <span>题型 9 · Boss 关 · 短篇作文挑战</span>
                </div>
                <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">
                    《{challenge.title}》
                </h2>
                <p className="mt-1 text-sm text-white/90">{challenge.prompt}</p>
            </div>

            <div className="rounded-2xl border bg-white p-3.5 shadow-sm sm:p-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-600">
                        📱 手机端适配写作区 (目标 {challenge.minChars}–
                        {challenge.maxChars} 字)
                    </span>
                    <div className="flex items-center gap-2">
                        <span
                            className={cn(
                                'rounded-full px-2.5 py-0.5 text-xs font-bold',
                                rangeClass
                            )}
                        >
                            {totalChars} / {challenge.minChars}–
                            {challenge.maxChars} 자 (含空格)
                        </span>
                        <span className="text-xs text-slate-400">
                            不含空格 {charsWithoutSpaces} 자
                        </span>
                    </div>
                </div>

                <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                        className={cn(
                            'h-full transition-all duration-300',
                            progressClass
                        )}
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>

                <textarea
                    rows={6}
                    value={essayText}
                    disabled={submitted}
                    onChange={(event) => handleChange(event.target.value)}
                    placeholder="저는 매일 아침 도서관에서 한국어를 공부하고..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/40 p-3.5 text-base leading-relaxed text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200 disabled:bg-slate-100"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <AudioPlayButton
                        text={essayText || challenge.title}
                        languageCode={languageCode}
                        label={essayText ? '朗读我的作文' : '朗读题目'}
                        size="sm"
                    />
                    {essayText && !submitted ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleChange('')}
                            className="text-xs text-slate-500"
                        >
                            清空重写
                        </Button>
                    ) : undefined}
                </div>

                <div className="mt-3 border-t pt-3">
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                        ✨ 手机端快捷句块（点击插入）：
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                        {STARTER_CHIPS.map((chip) => (
                            <button
                                key={chip}
                                type="button"
                                disabled={submitted}
                                onClick={() => handleChange(essayText + chip)}
                                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
                            >
                                + {chip}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        <span>
                            自查清单 Checklist ({completedCount}/
                            {checklistResults.length})
                        </span>
                    </h3>
                    <span className="text-xs text-slate-500">
                        自动识别关键词 · 也可点击勾选
                    </span>
                </div>
                <ul className="space-y-2">
                    {checklistResults.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() =>
                                    setManualChecks((previous) => ({
                                        ...previous,
                                        [item.id]: !previous[item.id],
                                    }))
                                }
                                className="flex w-full items-start gap-2.5 rounded-lg p-1.5 text-left text-sm transition hover:bg-white"
                            >
                                {item.checked ? (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                ) : (
                                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                                )}
                                <span
                                    className={cn(
                                        'leading-snug',
                                        item.checked
                                            ? 'font-medium text-emerald-900'
                                            : 'text-slate-700'
                                    )}
                                >
                                    {item.label}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="rounded-2xl border bg-white shadow-sm">
                <button
                    type="button"
                    onClick={() => setShowSample((value) => !value)}
                    className="flex w-full items-center justify-between p-4 text-left font-semibold text-slate-800 hover:bg-slate-50"
                >
                    <span>📖 可折叠参考范文 (모범 답안 · 141 자)</span>
                    {showSample ? (
                        <ChevronUp className="h-4 w-4 text-slate-500" />
                    ) : (
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                    )}
                </button>
                {showSample ? (
                    <div className="space-y-3 border-t bg-slate-50/70 p-4">
                        <p className="rounded-xl border bg-white p-3.5 text-base font-medium leading-relaxed text-slate-900">
                            {challenge.sampleEssay}
                        </p>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <AudioPlayButton
                                text={challenge.sampleEssay}
                                languageCode={languageCode}
                                label="朗读参考范文 (0.85x)"
                                size="sm"
                            />
                            {submitted ? undefined : (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        handleChange(challenge.sampleEssay)
                                    }
                                    className="text-xs text-emerald-700"
                                >
                                    填入范文试读/修改
                                </Button>
                            )}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600">
                            <strong>中文参考译文：</strong>
                            {challenge.sampleTranslation}
                        </p>
                        <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
                            {challenge.sampleNotes.map((note) => (
                                <li key={note}>{note}</li>
                            ))}
                        </ul>
                    </div>
                ) : undefined}
            </div>

            <ChallengeFeedbackBanner
                submitted={submitted}
                correct={correct}
                canSubmit={Boolean(essayText.trim())}
                submitLabel="提交 Boss 作文"
                explanation={
                    correct
                        ? `太棒了！你的短文共 ${totalChars} 字，覆盖了 ${completedCount} 项核心语法要点！`
                        : `当前 ${totalChars} 字（目标 ${challenge.minChars}–${challenge.maxChars} 字），已完成 ${completedCount}/${checklistResults.length} 项语法检查，可以继续润色或参考范文！`
                }
                onSubmit={handleSubmit}
                onContinue={onContinue}
                onSkip={onSkip}
            />
        </div>
    )
}
