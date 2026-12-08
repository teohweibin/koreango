import { Suspense } from 'react'
import ChallengeRunner from '@/components/challenge-runner'
import {
    getCourseDetail,
    getCourseId,
    getSkillDetail,
    listAllSkillRouteParameters,
} from '@/data/course'

export async function generateStaticParams() {
    return listAllSkillRouteParameters()
}

type Props = {
    params: {
        sourceLanguageCode: string
        targetLanguageCode: string
        skillSlug: string
    }
}

export default async function SkillPracticePage({ params }: Props) {
    const courseId = await getCourseId(params)
    const courseDetail = await getCourseDetail(courseId)
    const skillDetail = await getSkillDetail(courseId, params.skillSlug)
    const courseHref = `/${params.sourceLanguageCode}/courses/${params.targetLanguageCode}`

    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-3xl p-8 text-center text-sm text-slate-500">
                    Loading practice session...
                </div>
            }
        >
            <ChallengeRunner
                courseId={courseId}
                languageName={courseDetail.targetLanguage.name}
                languageCode={courseDetail.languageCode}
                specialCharacters={courseDetail.specialCharacters}
                skillTitle={skillDetail.skill.title}
                skillSlug={params.skillSlug}
                challenges={skillDetail.payload.challenges}
                introductionMarkdown={skillDetail.introductionMarkdown}
                courseHref={courseHref}
            />
        </Suspense>
    )
}
