import type { Metadata } from 'next'
import { listAvailableCourses } from '@/data/course'
import CourseCard from './course-card'

export const metadata: Metadata = {
    title: 'KoreanGo',
    description:
        'KoreanGo: gamified Korean practice for SNU Korean 1A (Chapters 4 & 5)',
}

export default async function Home() {
    const courseData = await listAvailableCourses()

    return (
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
            <div className="relative mb-8 overflow-hidden rounded-[28px] border-2 border-[#9acfc8] bg-[#eee8d5] px-6 py-8 dark:border-[#2aa198] dark:bg-[#073642] sm:px-9">
                <span className="absolute -right-3 -top-7 text-8xl opacity-20 sm:text-9xl">
                    🧭
                </span>
                <div className="relative max-w-2xl">
                    <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-emerald-700 dark:text-[#2aa198]">
                        KoreanGo quest map
                    </p>
                    <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-800 dark:text-[#eee8d5] sm:text-4xl">
                        Choose your next language quest
                    </h1>
                    <p className="mt-3 text-sm font-semibold leading-6 text-slate-600 dark:text-[#93a1a1] sm:text-base">
                        选择一门课程，沿着学习地图闯关，并将完成的关卡加入复习区。
                    </p>
                </div>
            </div>
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-800 dark:text-[#eee8d5]">
                    Available quests
                </h2>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-sm dark:bg-[#073642] dark:text-[#2aa198]">
                    {courseData.length} courses
                </span>
            </div>
            <ul className="grid gap-5 lg:grid-cols-2">
                {courseData.map((course) => (
                    <li key={course.id}>
                        <CourseCard course={course} />
                    </li>
                ))}
            </ul>
        </main>
    )
}
