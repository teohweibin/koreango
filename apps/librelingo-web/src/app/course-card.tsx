import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Course } from '@/data/course'
import Link from 'next/link'

type Props = {
    course: Course
}

export default function CourseCard(props: Props) {
    const { course } = props
    const coursePageUrl = `/${course.uiLanguage}/courses/${course.languageCode}`

    return (
        <Card className="transition-shadow hover:shadow-md">
            <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-xl font-bold">
                        {course.languageName}
                    </CardTitle>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {course.uiLanguage} → {course.languageCode}
                    </span>
                </div>
                <CardDescription>{course.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-600">
                <p>
                    {course.modulesCount} Modules · {course.skillsCount} Skills
                </p>
                {course.languageCode === 'ko' ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">
                            Ch.4 Everyday Life
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">
                            Ch.5 Restaurant
                        </span>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                            8 大题型 + Boss 作文
                        </span>
                        <span className="rounded bg-sky-100 px-2 py-0.5 text-xs text-sky-800">
                            Web Speech 韩语朗读
                        </span>
                    </div>
                ) : undefined}
            </CardContent>
            <CardFooter>
                <Button
                    asChild
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                    <Link href={coursePageUrl}>Learn</Link>
                </Button>
            </CardFooter>
        </Card>
    )
}
