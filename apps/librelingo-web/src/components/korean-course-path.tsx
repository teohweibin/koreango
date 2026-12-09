'use client'

import Link from 'next/link'
import { useContext, useEffect, useMemo, useState } from 'react'
import {
    BookOpen,
    Check,
    ChevronRight,
    Crown,
    Flame,
    Gem,
    LockKeyhole,
    Play,
    RotateCcw,
    Star,
    Trophy,
} from 'lucide-react'
import type { CourseModule } from '@/lib/types'
import { CloudSyncContext } from '@/components/cloud-sync-provider'

type Props = {
    courseId: string
    courseHref: string
    languageCode: string
    languageName: string
    modules: CourseModule[]
}

const EXAM_SHORTCUTS = [
    ['听写', '🎧', '4-1-daily-actions-particles?type=listeningExercise'],
    ['助词', '🧩', '4-2-places-connectors?type=particleCloze'],
    ['重组', '🔤', '4-2-places-connectors?type=chips'],
    ['问答', '💬', '5-1-numbers-ordering?type=qaInput:answer'],
    ['填空', '📝', '5-1-numbers-ordering?type=contextCloze'],
    ['看图', '🖼️', '5-2-tastes-boss-essay?type=pictureNaming'],
    ['对话', '🗣️', '5-1-numbers-ordering?type=dialogueOrder'],
] as const

export default function KoreanCoursePath({
    courseId,
    courseHref,
    languageCode,
    languageName,
    modules,
}: Props) {
    const { isLoading: isCloudSyncLoading, revision: cloudRevision } =
        useContext(CloudSyncContext)
    const skills = useMemo(
        () => modules.flatMap((module) => module.skills),
        [modules]
    )
    const [completedSkills, setCompletedSkills] = useState<
        Record<string, number>
    >({})

    useEffect(() => {
        if (isCloudSyncLoading) return
        try {
            setCompletedSkills(
                JSON.parse(
                    window.localStorage.getItem(
                        `librelingo-progress-${courseId}`
                    ) ?? '{}'
                )
            )
        } catch {
            setCompletedSkills({})
        }
    }, [cloudRevision, courseId, isCloudSyncLoading])

    const completedCount = skills.filter(
        (skill) => completedSkills[skill.practiceHref]
    ).length
    const completedLessons = skills.filter(
        (skill) => completedSkills[skill.practiceHref]
    )
    const progress =
        skills.length === 0
            ? 0
            : Math.round((completedCount / skills.length) * 100)
    const nextSkill =
        skills.find((skill) => !completedSkills[skill.practiceHref]) ??
        skills[0]
    const isKorean = languageCode === 'ko'
    const questTitle = isKorean
        ? 'Korean quest · Chapter 4 & 5'
        : `${languageName} quest · Course path`
    const questDescription = isKorean
        ? '日常生活到餐厅点餐，完成关卡，练习 9 大题型，解锁最终 Boss 作文。'
        : '完成关卡、积累进度，并在复习区巩固已学内容。'

    return (
        <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
            <header className="mb-6 flex items-center justify-between gap-3">
                <Link
                    href="/"
                    className="text-sm font-extrabold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                >
                    ← All Courses
                </Link>
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-orange-200 bg-orange-50 px-3 py-1 text-sm font-extrabold text-orange-600 dark:border-[#cb4b16] dark:bg-[#073642] dark:text-[#f0955f]">
                        <Flame className="h-4 w-4 fill-current" /> Start a
                        streak
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-violet-200 bg-violet-50 px-3 py-1 text-sm font-extrabold text-violet-600">
                        <Gem className="h-4 w-4 fill-current" /> 0
                    </span>
                </div>
            </header>

            <section className="relative overflow-hidden rounded-[28px] border-2 border-[#9acfc8] bg-[#eee8d5] px-5 py-7 sm:px-9 sm:py-9 dark:border-[#2aa198] dark:bg-[#073642]">
                <div className="absolute -right-4 -top-8 text-8xl opacity-20 sm:text-9xl">
                    🐯
                </div>
                <div className="relative max-w-2xl">
                    <p className="mb-2 text-sm font-extrabold uppercase tracking-[0.16em] text-emerald-700">
                        {questTitle}
                    </p>
                    <h1 className="text-3xl font-black tracking-tight text-slate-800 dark:text-white sm:text-4xl">
                        {languageName}
                    </h1>
                    <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-slate-600 dark:text-emerald-100 sm:text-base">
                        {questDescription}
                    </p>
                    <div className="mt-6 max-w-md">
                        <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-700 dark:text-emerald-100">
                            <span>Course progress</span>
                            <span>
                                {completedCount} / {skills.length} lessons
                            </span>
                        </div>
                        <div className="h-4 overflow-hidden rounded-full border-2 border-emerald-200 bg-white dark:bg-slate-800">
                            <div
                                className="h-full rounded-full bg-[#2aa198] transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                    {nextSkill ? (
                        <Link
                            href={`${courseHref}/skills/${nextSkill.practiceHref}`}
                            className="mt-6 inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#167d78] bg-[#2aa198] px-5 py-3 text-sm font-black text-white transition hover:bg-[#3bb7ad] active:translate-y-1 active:border-b-0 dark:border-[#0e4f4b] dark:bg-[#16756f] dark:hover:bg-[#12615c]"
                        >
                            <Play className="h-4 w-4 fill-current" />
                            {completedCount === skills.length
                                ? '再闯一关'
                                : '继续学习'}
                        </Link>
                    ) : undefined}
                </div>
            </section>

            <section className="mt-8 grid gap-3 sm:grid-cols-3">
                <StatCard
                    icon={
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    }
                    value={String(skills.length)}
                    label="Lessons to explore"
                />
                <StatCard
                    icon={<Trophy className="h-5 w-5 text-[#ff9600]" />}
                    value={isKorean ? '9' : String(modules.length)}
                    label={
                        isKorean ? 'Practice modes included' : 'Learning units'
                    }
                />
                <StatCard
                    icon={<BookOpen className="h-5 w-5 text-[#1cb0f6]" />}
                    value={languageCode}
                    label={
                        isKorean ? 'Built-in pronunciation' : 'Target language'
                    }
                />
            </section>

            <section className="mt-8 rounded-3xl border-2 border-amber-200 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/40 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-200 text-amber-700 dark:bg-amber-900 dark:text-amber-200">
                            <RotateCcw className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
                                Revision zone
                            </p>
                            <h2 className="font-black text-slate-800 dark:text-white">
                                复习已完成的关卡
                            </h2>
                            <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
                                完成关卡后会自动加入这里，可随时进行混合练习。
                            </p>
                        </div>
                    </div>
                    <span className="self-start rounded-full bg-white px-3 py-1 text-sm font-black text-amber-700 dark:bg-slate-800 dark:text-amber-300">
                        {completedLessons.length} ready
                    </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    {completedLessons.length > 0 ? (
                        completedLessons.map((skill) => (
                            <Link
                                key={skill.id}
                                href={`${courseHref}/skills/${skill.practiceHref}?type=mixed`}
                                className="rounded-xl border-2 border-amber-200 border-b-4 bg-white px-3 py-2 text-sm font-extrabold text-slate-700 transition hover:border-amber-400 hover:text-amber-700 dark:border-amber-900 dark:bg-slate-800 dark:text-slate-100"
                            >
                                {skill.title}
                                <RotateCcw className="ml-1.5 inline h-3.5 w-3.5" />
                            </Link>
                        ))
                    ) : (
                        <Link
                            href={`${courseHref}/skills/${nextSkill?.practiceHref ?? ''}`}
                            className="rounded-xl border-2 border-amber-300 border-b-4 bg-white px-3 py-2 text-sm font-extrabold text-amber-700 transition hover:border-amber-500 dark:bg-slate-800 dark:text-amber-300"
                        >
                            完成第一关以解锁复习
                        </Link>
                    )}
                </div>
            </section>

            <section className="mt-10">
                <div className="mb-5 flex items-end justify-between gap-3">
                    <div>
                        <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-emerald-600">
                            Your learning path
                        </p>
                        <h2 className="text-2xl font-black text-slate-800">
                            学习地图
                        </h2>
                    </div>
                    <p className="hidden text-sm font-bold text-slate-500 sm:block">
                        完成一关，下一关即刻解锁
                    </p>
                </div>
                <div className="relative mx-auto max-w-xl space-y-8 before:absolute before:left-1/2 before:top-12 before:h-[calc(100%-6rem)] before:w-2 before:-translate-x-1/2 before:rounded-full before:bg-emerald-100">
                    {modules.map((module, moduleIndex) => (
                        <div key={module.title} className="relative">
                            <div className="mb-5 rounded-2xl border-2 border-sky-200 border-b-4 bg-sky-50 px-4 py-3 text-center dark:border-[#268bd2] dark:bg-[#073642]">
                                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-sky-600">
                                    Unit {moduleIndex + 1}
                                </p>
                                <h2 className="mt-1 text-lg font-black text-slate-800">
                                    {module.title}
                                </h2>
                            </div>
                            <div className="space-y-5">
                                {module.skills.map((skill, skillIndex) => {
                                    const isComplete = Boolean(
                                        completedSkills[skill.practiceHref]
                                    )
                                    const isCurrent =
                                        skill.practiceHref ===
                                        nextSkill?.practiceHref
                                    const isBoss =
                                        isKorean &&
                                        skill.practiceHref ===
                                            '5-2-tastes-boss-essay'
                                    const nodeState = getNodeState(
                                        isBoss,
                                        isComplete,
                                        isCurrent
                                    )
                                    return (
                                        <div
                                            key={skill.id}
                                            className={`relative flex ${skillIndex % 2 === 0 ? 'justify-start sm:pr-12' : 'justify-end sm:pl-12'}`}
                                        >
                                            <Link
                                                href={`${courseHref}/skills/${skill.practiceHref}`}
                                                className="group flex w-full max-w-[22rem] items-center gap-3 rounded-2xl border-2 border-slate-200 border-b-4 bg-white p-3 transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[0_3px_0_#b8d8d3]"
                                            >
                                                <span
                                                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-b-[6px] text-lg ${nodeState.className}`}
                                                >
                                                    {nodeState.icon}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-sm font-black text-slate-800">
                                                        {skill.title}
                                                    </span>
                                                    <span className="mt-0.5 block truncate text-xs font-semibold text-slate-500">
                                                        {skill.summary
                                                            .slice(0, 2)
                                                            .join(' · ')}
                                                    </span>
                                                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                                                        {nodeState.label}{' '}
                                                        <ChevronRight className="h-3.5 w-3.5" />
                                                    </span>
                                                </span>
                                            </Link>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {isKorean ? (
                <section className="mt-10 rounded-3xl border-2 border-violet-200 bg-violet-50 p-5 dark:border-[#6c71c4] dark:bg-[#073642] sm:p-6">
                    <div className="mb-4 flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-200 text-xl dark:bg-[#6c71c4]">
                            ⚡
                        </span>
                        <div>
                            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-violet-600">
                                Quick practice
                            </p>
                            <h2 className="font-black text-slate-800">
                                9 大题型专项练习
                            </h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {EXAM_SHORTCUTS.map(([label, icon, href]) => (
                            <Link
                                key={href}
                                href={`${courseHref}/skills/${href}`}
                                className="rounded-xl border-2 border-violet-100 border-b-4 bg-white px-3 py-2.5 text-sm font-extrabold text-slate-700 transition hover:border-violet-300 hover:text-violet-700 dark:border-[#586e75] dark:bg-[#002b36] dark:text-[#93a1a1]"
                            >
                                <span className="mr-1.5">{icon}</span>
                                {label}
                            </Link>
                        ))}
                    </div>
                </section>
            ) : undefined}
        </main>
    )
}

function StatCard({
    icon,
    value,
    label,
}: {
    icon: React.ReactNode
    value: string
    label: string
}) {
    return (
        <div className="rounded-2xl border-2 border-slate-200 border-b-4 bg-white p-4">
            {icon}
            <p className="mt-2 text-xl font-black text-slate-800">{value}</p>
            <p className="text-xs font-bold text-slate-500">{label}</p>
        </div>
    )
}

function getNodeState(
    isBoss: boolean,
    isComplete: boolean,
    isCurrent: boolean
) {
    if (isBoss)
        return {
            className: 'border-amber-600 bg-[#ffc800] text-white',
            icon: <Crown className="h-6 w-6 fill-current" />,
            label: 'Boss challenge',
        }
    if (isComplete)
        return {
            className: 'border-[#58a700] bg-[#58cc02] text-white',
            icon: <Check className="h-7 w-7" />,
            label: 'Completed',
        }
    if (isCurrent)
        return {
            className: 'border-sky-600 bg-[#1cb0f6] text-white animate-pulse',
            icon: <Play className="h-6 w-6 fill-current" />,
            label: 'Start now',
        }
    return {
        className: 'border-slate-300 bg-slate-200 text-slate-500',
        icon: <LockKeyhole className="h-5 w-5" />,
        label: 'Practice',
    }
}
