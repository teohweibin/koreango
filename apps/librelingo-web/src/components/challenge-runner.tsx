'use client'

import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    RotateCcw,
    Trophy,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import CardsChallengeView from '@/components/challenges/cards-challenge-view'
import ChipsChallengeView from '@/components/challenges/chips-challenge-view'
import ContextClozeChallengeView from '@/components/challenges/context-cloze-challenge-view'
import DialogueOrderChallengeView from '@/components/challenges/dialogue-order-challenge-view'
import EssayBossChallengeView from '@/components/challenges/essay-boss-challenge-view'
import ListeningChallengeView from '@/components/challenges/listening-challenge-view'
import OptionsChallengeView from '@/components/challenges/options-challenge-view'
import ParticleClozeChallengeView from '@/components/challenges/particle-cloze-challenge-view'
import PictureNamingChallengeView from '@/components/challenges/picture-naming-challenge-view'
import QaInputChallengeView from '@/components/challenges/qa-input-challenge-view'
import ShortInputChallengeView from '@/components/challenges/short-input-challenge-view'
import { playFeedbackSound, stopAllSpeech } from '@/lib/audio'
import type { Challenge } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
    notifyLearningStorageChange,
    removeLearningStorageItem,
} from '@/lib/progress-storage'
import { CloudSyncContext } from '@/components/cloud-sync-provider'

type Props = {
    courseId: string
    languageName: string
    languageCode: string
    specialCharacters: string[]
    skillTitle: string
    skillSlug: string
    challenges: Challenge[]
    introductionMarkdown?: string
    courseHref: string
}

export type FilterKey =
    | 'mixed'
    | 'listeningExercise'
    | 'particleCloze'
    | 'chips'
    | 'qaInput:ask'
    | 'qaInput:answer'
    | 'contextCloze'
    | 'pictureNaming'
    | 'dialogueOrder'
    | 'essayBoss'

const FILTER_LABELS: Array<{ key: FilterKey; label: string }> = [
    { key: 'mixed', label: '🎯 综合闯关 Mixed' },
    { key: 'listeningExercise', label: '🎧 1.听写' },
    { key: 'particleCloze', label: '🧩 2.助词专项' },
    { key: 'chips', label: '🔤 3.词句重组' },
    { key: 'qaInput:ask', label: '❓ 4.看答写问' },
    { key: 'qaInput:answer', label: '💬 5.看问写答' },
    { key: 'contextCloze', label: '📝 6.选词填充' },
    { key: 'pictureNaming', label: '🖼️ 7.看图命名' },
    { key: 'dialogueOrder', label: '🗣️ 8.对话排序' },
    { key: 'essayBoss', label: '👑 9.Boss作文' },
]

function getChallengeFilterKey(challenge: Challenge): FilterKey | undefined {
    if (challenge.type === 'qaInput') {
        return challenge.mode === 'ask' ? 'qaInput:ask' : 'qaInput:answer'
    }
    if (
        challenge.type === 'listeningExercise' ||
        challenge.type === 'particleCloze' ||
        challenge.type === 'chips' ||
        challenge.type === 'contextCloze' ||
        challenge.type === 'pictureNaming' ||
        challenge.type === 'dialogueOrder' ||
        challenge.type === 'essayBoss'
    ) {
        return challenge.type
    }
    return undefined
}

function buildMixedSession(challenges: Challenge[]): Challenge[] {
    const cardsAndOptions = challenges
        .filter((item) => item.type === 'cards' || item.type === 'options')
        .slice(0, 3)
    const listening = challenges
        .filter((item) => item.type === 'listeningExercise')
        .slice(0, 3)
    const particles = challenges.filter((item) => item.type === 'particleCloze')
    const chips = challenges
        .filter(
            (item) => item.type === 'chips' && !item.translatesToSourceLanguage
        )
        .slice(0, 3)
    const contextCloze = challenges.filter(
        (item) => item.type === 'contextCloze'
    )
    const qaAsk = challenges.filter(
        (item) => item.type === 'qaInput' && item.mode === 'ask'
    )
    const qaAnswer = challenges.filter(
        (item) => item.type === 'qaInput' && item.mode === 'answer'
    )
    const dialogues = challenges.filter((item) => item.type === 'dialogueOrder')
    const essayBoss = challenges.filter((item) => item.type === 'essayBoss')
    const pictureNaming = challenges.filter(
        (item) => item.type === 'pictureNaming'
    )

    const combined = [
        ...cardsAndOptions,
        ...listening,
        ...particles,
        ...chips,
        ...contextCloze,
        ...qaAsk,
        ...qaAnswer,
        ...pictureNaming,
        ...dialogues,
        ...essayBoss,
    ]

    return combined.length > 0 ? combined : challenges.slice(0, 12)
}

export default function ChallengeRunner({
    courseId,
    languageName,
    languageCode,
    specialCharacters,
    skillTitle,
    skillSlug,
    challenges,
    introductionMarkdown,
    courseHref,
}: Props) {
    const { isLoading: isCloudSyncLoading } = useContext(CloudSyncContext)
    const searchParameters = useSearchParams()
    const initialTypeParameter = searchParameters.get('type') as
        | FilterKey
        | undefined

    const [activeFilter, setActiveFilter] = useState<FilterKey>(
        initialTypeParameter ?? 'mixed'
    )
    const [showGrammar, setShowGrammar] = useState(false)
    const [sessionSeed, setSessionSeed] = useState(0)

    const availableFilters = useMemo(() => {
        const presentKeys = new Set<FilterKey>()
        for (const challenge of challenges) {
            const key = getChallengeFilterKey(challenge)
            if (key) {
                presentKeys.add(key)
            }
        }
        return FILTER_LABELS.filter(
            (item) => item.key === 'mixed' || presentKeys.has(item.key)
        )
    }, [challenges])

    useEffect(() => {
        if (
            initialTypeParameter &&
            availableFilters.some((item) => item.key === initialTypeParameter)
        ) {
            setActiveFilter(initialTypeParameter)
        }
    }, [initialTypeParameter, availableFilters])

    const activeQueue = useMemo(() => {
        if (activeFilter === 'mixed') {
            return buildMixedSession(challenges)
        }
        const filtered = challenges.filter(
            (item) => getChallengeFilterKey(item) === activeFilter
        )
        if (activeFilter === 'chips') {
            const targetOnly = filtered.filter(
                (item) =>
                    item.type === 'chips' && !item.translatesToSourceLanguage
            )
            return targetOnly.length > 0 ? targetOnly : filtered
        }
        if (activeFilter === 'listeningExercise') {
            return filtered.slice(0, 8)
        }
        return filtered
    }, [activeFilter, challenges])

    const [currentIndex, setCurrentIndex] = useState(0)
    const [stats, setStats] = useState({ correct: 0, incorrect: 0, skipped: 0 })
    const [isSessionRestored, setIsSessionRestored] = useState(false)
    const sessionStorageKey = `librelingo-session-${courseId}-${skillSlug}-${activeFilter}`

    useEffect(() => {
        // Do not stop speech here: this runs after the new question has
        // mounted, so it would cancel the question's auto-played audio.
        if (isCloudSyncLoading) return
        setIsSessionRestored(false)
        const emptyStats = { correct: 0, incorrect: 0, skipped: 0 }

        if (sessionSeed > 0) {
            removeLearningStorageItem(sessionStorageKey)
            setCurrentIndex(0)
            setStats(emptyStats)
            setIsSessionRestored(true)
            return
        }

        try {
            const savedSession = JSON.parse(
                window.localStorage.getItem(sessionStorageKey) ?? '{}'
            ) as {
                currentIndex?: number
                stats?: typeof emptyStats
            }
            setCurrentIndex(savedSession.currentIndex ?? 0)
            setStats(savedSession.stats ?? emptyStats)
        } catch {
            setCurrentIndex(0)
            setStats(emptyStats)
        }
        setIsSessionRestored(true)
    }, [
        activeFilter,
        courseId,
        isCloudSyncLoading,
        sessionSeed,
        sessionStorageKey,
        skillSlug,
    ])

    useEffect(() => {
        return () => {
            stopAllSpeech()
        }
    }, [])

    const isFinished =
        activeQueue.length > 0 && currentIndex >= activeQueue.length
    const currentChallenge = activeQueue[currentIndex]

    useEffect(() => {
        if (
            isCloudSyncLoading ||
            !isSessionRestored ||
            typeof window === 'undefined'
        )
            return
        if (isFinished) {
            // Also deletes the cloud copy, so a finished session cannot
            // be restored on reload or on another device.
            removeLearningStorageItem(sessionStorageKey)
            return
        }
        window.localStorage.setItem(
            sessionStorageKey,
            JSON.stringify({ currentIndex, stats })
        )
        notifyLearningStorageChange(sessionStorageKey)
    }, [
        currentIndex,
        isCloudSyncLoading,
        isFinished,
        isSessionRestored,
        sessionStorageKey,
        stats,
    ])

    // Count each finished session once, even if effects re-run.
    const hasRecordedCompletionReference = useRef(false)

    useEffect(() => {
        if (!isFinished) {
            hasRecordedCompletionReference.current = false
            return
        }
        if (
            !isCloudSyncLoading &&
            !hasRecordedCompletionReference.current &&
            typeof window !== 'undefined'
        ) {
            hasRecordedCompletionReference.current = true
            playFeedbackSound('complete')
            const progressKey = `librelingo-progress-${courseId}`
            try {
                const existing = JSON.parse(
                    window.localStorage.getItem(progressKey) ?? '{}'
                ) as Record<string, number>
                existing[skillSlug] = (existing[skillSlug] ?? 0) + 1
                window.localStorage.setItem(
                    progressKey,
                    JSON.stringify(existing)
                )
                notifyLearningStorageChange(progressKey)
            } catch {
                // ignore storage errors
            }
        }
    }, [courseId, isCloudSyncLoading, isFinished, skillSlug])

    const handleResult = (isCorrect: boolean) => {
        playFeedbackSound(isCorrect ? 'correct' : 'wrong')
        setStats((previous) => ({
            ...previous,
            correct: previous.correct + (isCorrect ? 1 : 0),
            incorrect: previous.incorrect + (isCorrect ? 0 : 1),
        }))
    }

    const handleContinue = () => {
        stopAllSpeech()
        setCurrentIndex((previous) => previous + 1)
    }

    const handleSkip = () => {
        stopAllSpeech()
        setStats((previous) => ({
            ...previous,
            skipped: previous.skipped + 1,
        }))
        setCurrentIndex((previous) => previous + 1)
    }

    const progressPercent =
        activeQueue.length > 0
            ? Math.min(
                  100,
                  Math.round((currentIndex / activeQueue.length) * 100)
              )
            : 0

    const renderCurrentChallenge = (challenge: Challenge) => {
        switch (challenge.type) {
            case 'listeningExercise': {
                return (
                    <ListeningChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        specialCharacters={specialCharacters}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'particleCloze': {
                return (
                    <ParticleClozeChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'chips': {
                return (
                    <ChipsChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'qaInput': {
                return (
                    <QaInputChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        specialCharacters={specialCharacters}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'contextCloze': {
                return (
                    <ContextClozeChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'dialogueOrder': {
                return (
                    <DialogueOrderChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'pictureNaming': {
                return (
                    <PictureNamingChallengeView
                        challenge={challenge}
                        specialCharacters={specialCharacters}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'essayBoss': {
                return (
                    <EssayBossChallengeView
                        challenge={challenge}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'options': {
                return (
                    <OptionsChallengeView
                        challenge={challenge}
                        allChallenges={challenges}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'shortInput': {
                return (
                    <ShortInputChallengeView
                        challenge={challenge}
                        languageName={languageName}
                        languageCode={languageCode}
                        specialCharacters={specialCharacters}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
            case 'cards': {
                return (
                    <CardsChallengeView
                        challenge={challenge}
                        allChallenges={challenges}
                        languageCode={languageCode}
                        onResult={handleResult}
                        onContinue={handleContinue}
                        onSkip={handleSkip}
                    />
                )
            }
        }
    }

    const renderBody = () => {
        if (isFinished) {
            return (
                <div className="space-y-5 py-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                        <Trophy className="h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                        <h2 className="text-2xl font-extrabold text-slate-900">
                            수고했어요! 本关练习完成！
                        </h2>
                        <p className="text-sm text-slate-600">
                            正确 {stats.correct} 题 · 需巩固 {stats.incorrect}{' '}
                            题 · 跳过 {stats.skipped} 题
                        </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                stopAllSpeech()
                                setSessionSeed((value) => value + 1)
                            }}
                            className="gap-2"
                        >
                            <RotateCcw className="h-4 w-4" />
                            <span>再练一遍</span>
                        </Button>
                        <Button
                            asChild
                            className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                            <Link href={courseHref}>
                                <CheckCircle2 className="h-4 w-4" />
                                <span>返回课程总览</span>
                            </Link>
                        </Button>
                    </div>
                </div>
            )
        }

        if (currentChallenge) {
            return (
                <div
                    key={`${activeFilter}-${sessionSeed}-${currentChallenge.id}`}
                >
                    {renderCurrentChallenge(currentChallenge)}
                </div>
            )
        }

        return (
            <div className="py-10 text-center text-sm text-slate-500">
                当前筛选下暂无题目，请切换其他题型。
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-3xl space-y-5 px-3 py-5 sm:px-6 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-slate-600"
                >
                    <Link href={courseHref}>
                        <ArrowLeft className="h-4 w-4" />
                        <span>返回课程目录</span>
                    </Link>
                </Button>

                <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">
                        {languageName}
                    </p>
                    <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                        {skillTitle}
                    </h1>
                </div>
            </div>

            {introductionMarkdown ? (
                <div className="rounded-2xl border bg-white shadow-sm dark:border-[#586e75] dark:bg-[#073642]">
                    <button
                        type="button"
                        onClick={() => setShowGrammar((value) => !value)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:text-[#eee8d5] dark:hover:bg-[#002b36]"
                    >
                        <span className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-emerald-600" />
                            <span>本关语法精讲 & 词汇笔记 (Grammar Notes)</span>
                        </span>
                        {showGrammar ? (
                            <ChevronUp className="h-4 w-4 text-slate-500" />
                        ) : (
                            <ChevronDown className="h-4 w-4 text-slate-500" />
                        )}
                    </button>
                    {showGrammar ? (
                        <div className="border-t bg-slate-50/70 px-4 py-3 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap dark:border-[#586e75] dark:bg-[#002b36] dark:text-[#eee8d5]">
                            {introductionMarkdown}
                        </div>
                    ) : undefined}
                </div>
            ) : undefined}

            <div className="flex flex-wrap gap-1.5">
                {availableFilters.map((filterItem) => (
                    <button
                        key={filterItem.key}
                        type="button"
                        onClick={() => {
                            stopAllSpeech()
                            setActiveFilter(filterItem.key)
                        }}
                        className={cn(
                            'rounded-full border px-3 py-1 text-xs font-semibold transition',
                            activeFilter === filterItem.key
                                ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                        )}
                    >
                        {filterItem.label}
                    </button>
                ))}
            </div>

            <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>
                        Progress:{' '}
                        {Math.min(
                            currentIndex + (isFinished ? 0 : 1),
                            activeQueue.length
                        )}{' '}
                        / {activeQueue.length}
                    </span>
                    <span className="flex items-center gap-3">
                        <span className="text-emerald-700">
                            ✓ {stats.correct}
                        </span>
                        <span className="text-rose-600">
                            ✗ {stats.incorrect}
                        </span>
                    </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            </div>

            <div className="rounded-3xl border bg-white p-4 shadow-sm sm:p-6">
                {renderBody()}
            </div>
        </div>
    )
}
