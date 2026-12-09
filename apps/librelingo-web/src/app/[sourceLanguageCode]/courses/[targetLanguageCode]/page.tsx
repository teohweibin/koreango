import Link from 'next/link'
import { ArrowLeft, BookOpen, Crown, PlayCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import KoreanCoursePath from '@/components/korean-course-path'
import {
    getCourseDetail,
    getCourseId,
    listAvailableCourses,
} from '@/data/course'

export async function generateStaticParams() {
    const courses = await listAvailableCourses()

    return courses.map((course) => ({
        sourceLanguageCode: course.uiLanguage,
        targetLanguageCode: course.languageCode,
    }))
}

type Props = {
    params: {
        sourceLanguageCode: string
        targetLanguageCode: string
    }
}

const KOREAN_EXAM_SHORTCUTS = [
    {
        title: '1. 听写 Listening',
        description: '听韩语语音写下或拼出句子 (ko-KR, 0.85x)',
        hrefSuffix: '4-1-daily-actions-particles?type=listeningExercise',
        badge: '🎧 听写',
    },
    {
        title: '2. 助词专项 Particles',
        description: '을/를/이/가/에/에서 挖空选择与语法解析',
        hrefSuffix: '4-2-places-connectors?type=particleCloze',
        badge: '🧩 助词',
    },
    {
        title: '3. 词句重组 Word Order',
        description: '打乱韩语词块重组成通顺句子',
        hrefSuffix: '4-2-places-connectors?type=chips',
        badge: '🔤 重组',
    },
    {
        title: '4. 看答写问 Write Question',
        description: '根据回答写出合理韩语问句（支持输入/词块）',
        hrefSuffix: '4-1-daily-actions-particles?type=qaInput:ask',
        badge: '❓ 写问句',
    },
    {
        title: '5. 看问写答 Write Answer',
        description: '根据问题写出自然韩语答句（多答案判对）',
        hrefSuffix: '5-1-numbers-ordering?type=qaInput:answer',
        badge: '💬 写答句',
    },
    {
        title: '6. 选词填充 Context Cloze',
        description: '固有数词 한/두/세/네 + 量词与味道形容词',
        hrefSuffix: '5-1-numbers-ordering?type=contextCloze',
        badge: '📝 填空',
    },
    {
        title: '7. 看图写物品 Picture Naming',
        description: '看图并用韩语写出课本中的物品、地点或食物名称',
        hrefSuffix: '5-2-tastes-boss-essay?type=pictureNaming',
        badge: '🖼️ 看图',
    },
    {
        title: '8. 对话排序 Dialogue Order',
        description: '4 句日常与餐厅点餐对话按逻辑排序 + 连播',
        hrefSuffix: '5-1-numbers-ordering?type=dialogueOrder',
        badge: '🗣️ 排序',
    },
    {
        title: '9. 短篇作文 Boss 关',
        description: '《나의 일상과 좋아하는 식당》100–150 字 + 范文',
        hrefSuffix: '5-2-tastes-boss-essay?type=essayBoss',
        badge: '👑 Boss',
    },
]

export default async function CourseHomePage({ params }: Props) {
    const courseId = await getCourseId(params)
    const detail = await getCourseDetail(courseId)
    const baseCourseUrl = `/${params.sourceLanguageCode}/courses/${params.targetLanguageCode}`

    return (
        <KoreanCoursePath
            courseId={courseId}
            courseHref={baseCourseUrl}
            languageCode={detail.languageCode}
            languageName={detail.targetLanguage.name}
            modules={detail.modules}
        />
    )

    return (
        <main className="mx-auto max-w-4xl space-y-8 px-4 py-8">
            <div className="space-y-3">
                <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="-ml-2 gap-1.5 text-slate-600"
                >
                    <Link href="/">
                        <ArrowLeft className="h-4 w-4" />
                        <span>All Courses</span>
                    </Link>
                </Button>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
                    <div className="space-y-1.5">
                        <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-semibold text-emerald-800">
                            Target Language: {detail.languageCode}
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                            {detail.targetLanguage.name}
                        </h1>
                        <p className="text-sm text-slate-600">
                            {detail.languageCode === 'ko'
                                ? '包含第 4 课《日常生活》与第 5 课《餐厅点餐》，内置零配置 Web Speech 韩语语音朗读与 9 大考试题型。'
                                : 'Interactive modules and skill exercises.'}
                        </p>
                    </div>
                    {detail.languageCode === 'ko' ? (
                        <Button
                            asChild
                            className="gap-2 bg-amber-500 text-white hover:bg-amber-600"
                        >
                            <Link
                                href={`${baseCourseUrl}/skills/5-2-tastes-boss-essay?type=essayBoss`}
                            >
                                <Crown className="h-4 w-4" />
                                <span>直达 Boss 短篇作文</span>
                            </Link>
                        </Button>
                    ) : undefined}
                </div>
            </div>

            {detail.languageCode === 'ko' ? (
                <section className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">
                            9 大考试题型专项直达 (Quick Exam Practice)
                        </h2>
                        <span className="text-xs text-slate-500">
                            也可按下方章节关卡混合闯关
                        </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {KOREAN_EXAM_SHORTCUTS.map((item) => (
                            <Link
                                key={item.title}
                                href={`${baseCourseUrl}/skills/${item.hrefSuffix}`}
                                className="group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
                            >
                                <div className="space-y-1.5">
                                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 group-hover:bg-emerald-100 group-hover:text-emerald-800">
                                        {item.badge}
                                    </span>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs leading-relaxed text-slate-500">
                                        {item.description}
                                    </p>
                                </div>
                                <span className="mt-3 text-xs font-semibold text-emerald-700">
                                    Start →
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            ) : undefined}

            <section className="space-y-6">
                {detail.modules.map((courseModule, moduleIndex) => (
                    <div key={courseModule.title} className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                                {moduleIndex + 1}
                            </span>
                            <h2 className="text-xl font-bold text-slate-900">
                                {courseModule.title}
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {courseModule.skills.map((skill) => (
                                <Card
                                    key={skill.id}
                                    className="flex flex-col justify-between transition-shadow hover:shadow-md"
                                >
                                    <CardHeader className="pb-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="text-lg font-bold">
                                                {skill.title}
                                            </CardTitle>
                                            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                                                Lv.{skill.levels}
                                            </span>
                                        </div>
                                        <CardDescription className="flex items-center gap-1.5 text-xs">
                                            <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                                            <span>
                                                {skill.summary.length > 0
                                                    ? `${skill.summary.length} core items`
                                                    : 'Interactive practice'}
                                            </span>
                                        </CardDescription>
                                    </CardHeader>

                                    <CardContent className="pb-3">
                                        {skill.summary.length > 0 ? (
                                            <div className="flex flex-wrap gap-1.5">
                                                {skill.summary
                                                    .slice(0, 6)
                                                    .map((item, index) => (
                                                        <span
                                                            key={`${item}-${index}`}
                                                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                                                        >
                                                            {item}
                                                        </span>
                                                    ))}
                                            </div>
                                        ) : undefined}
                                    </CardContent>

                                    <CardFooter>
                                        <Button
                                            asChild
                                            className="w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
                                        >
                                            <Link
                                                href={`${baseCourseUrl}/skills/${skill.practiceHref}`}
                                            >
                                                <PlayCircle className="h-4 w-4" />
                                                <span>开始闯关 Practice</span>
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    </div>
                ))}
            </section>
        </main>
    )
}
