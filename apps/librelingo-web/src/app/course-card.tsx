import { Course } from '@/data/course'
import Link from 'next/link'
import { BookOpen, ChevronRight, Crown, Play, Star } from 'lucide-react'

type Props = {
    course: Course
}

export default function CourseCard(props: Props) {
    const { course } = props
    const coursePageUrl = `/${course.uiLanguage}/courses/${course.languageCode}`

    const isKorean = course.languageCode === 'ko'
    const accent = isKorean
        ? 'border-emerald-300 bg-emerald-50 dark:border-[#52725a] dark:bg-[#293c30]'
        : 'border-sky-300 bg-sky-50 dark:border-[#4c6870] dark:bg-[#29383a]'

    return (
        <Link
            href={coursePageUrl}
            className={`group relative flex min-h-[19rem] flex-col overflow-hidden rounded-[26px] border-2 border-b-[6px] p-5 transition hover:-translate-y-1 hover:shadow-[0_6px_0_#b6cfb4] dark:hover:shadow-[0_6px_0_#17241c] ${accent}`}
        >
            <span className="absolute -right-5 -top-7 text-8xl opacity-15">
                {isKorean ? '🐯' : '🦉'}
            </span>
            <div className="relative flex items-start justify-between gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-b-4 border-emerald-700 bg-[#58cc02] text-white">
                    <BookOpen className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-[#1f2d24] dark:text-[#cbe3c3]">
                    {course.uiLanguage} → {course.languageCode}
                </span>
            </div>
            <div className="relative mt-6">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700 dark:text-[#b8d3ad]">
                    {isKorean ? 'Featured quest' : 'Learning quest'}
                </p>
                <h3 className="mt-1 text-2xl font-black leading-tight text-slate-800 dark:text-[#f1f5ec]">
                    {course.languageName}
                </h3>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-600 dark:text-[#cfdbce]">
                    {course.description}
                </p>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-3 py-1 text-xs font-extrabold text-slate-700 dark:bg-[#1f2d24] dark:text-[#dae7d6]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {course.modulesCount} modules
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-3 py-1 text-xs font-extrabold text-slate-700 dark:bg-[#1f2d24] dark:text-[#dae7d6]">
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                    {course.skillsCount} lessons
                </span>
            </div>
            <div className="relative mt-auto flex items-center justify-between pt-6">
                <span className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-[#4c831d] bg-[#58cc02] px-4 py-2.5 text-sm font-black text-white group-hover:bg-[#76d22f]">
                    <Play className="h-4 w-4 fill-current" />
                    Start quest
                </span>
                <ChevronRight className="h-6 w-6 text-emerald-700 transition group-hover:translate-x-1 dark:text-[#b8d3ad]" />
            </div>
        </Link>
    )
}
