import type { Metadata } from 'next'
import { listAvailableCourses } from '@/data/course'
import CourseCard from './course-card'

export const metadata: Metadata = {
    title: 'LibreLingo',
    description: 'LibreLingo is an open source language-learning platform',
}

export default async function Home() {
    const courseData = await listAvailableCourses()

    return (
        <main className="mx-auto max-w-3xl px-4 py-8">
            <div className="mb-6 space-y-1">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-[#f1f5ec]">
                    LibreLingo Courses
                </h1>
                <p className="text-sm text-slate-600 dark:text-[#c9d4c7]">
                    Open-source interactive language learning · Select a course
                    to begin
                </p>
            </div>
            <ul className="flex flex-col space-y-5">
                {courseData.map((course) => (
                    <li key={course.id}>
                        <CourseCard course={course} />
                    </li>
                ))}
            </ul>
        </main>
    )
}
