import path from 'node:path'
import fs from 'node:fs'
import { notFound } from 'next/navigation'
import courseConfig from '@/courses/config.json'
import { koreanSupplementalChallenges } from '@/data/korean-supplemental-challenges'
import type {
    Challenge,
    CourseMetadata,
    CourseModule,
    SkillChallengesPayload,
    SkillSummary,
} from '@/lib/types'

export type CourseIdentityDescription = {
    sourceLanguageCode: string
    targetLanguageCode: string
}

export type Course = {
    id: string
    languageCode: string
    languageName: string
    uiLanguage: string
    repositoryURL: string
    inProduction: boolean
    description: string
    modulesCount: number
    skillsCount: number
}

export type SkillDetail = {
    skill: SkillSummary
    payload: SkillChallengesPayload
    introductionMarkdown: string | undefined
}

function getCourseFolder(jsonPath: string) {
    return path.join(process.cwd(), 'src', 'courses', jsonPath)
}

function getFullJsonPath(jsonPath: string) {
    return path.join(getCourseFolder(jsonPath), 'courseData.json')
}

function localAudioExists(audioId: string): boolean {
    if (!audioId) {
        return false
    }
    const voicePath = path.join(
        process.cwd(),
        'public',
        'voice',
        `${audioId}.mp3`
    )
    const audioPath = path.join(
        process.cwd(),
        'public',
        'audio',
        `${audioId}.mp3`
    )
    return fs.existsSync(voicePath) || fs.existsSync(audioPath)
}

async function getCourseMetadataByJsonPath(
    jsonPath: string
): Promise<CourseMetadata> {
    const fileContent = await fs.promises.readFile(
        getFullJsonPath(jsonPath),
        'utf8'
    )
    return JSON.parse(fileContent) as CourseMetadata
}

export async function listAvailableCourses(): Promise<Course[]> {
    return Promise.all(
        courseConfig
            .filter((item) => {
                return (
                    item.deploy &&
                    fs.existsSync(getFullJsonPath(item.paths.jsonFolder))
                )
            })
            .map(async (item) => {
                const jsonPath = item.paths.jsonFolder
                const data = await getCourseMetadataByJsonPath(jsonPath)
                const {
                    uiLanguage,
                    languageName,
                    languageCode,
                    repositoryURL,
                    modules = [],
                } = data

                const skillsCount = modules.reduce(
                    (total, currentModule) =>
                        total + currentModule.skills.length,
                    0
                )

                return {
                    id: jsonPath,
                    languageCode,
                    languageName,
                    uiLanguage,
                    repositoryURL,
                    inProduction: item.inProduction,
                    description: item.description,
                    modulesCount: modules.length,
                    skillsCount,
                }
            })
    )
}

export async function getCourseId(
    parameters: CourseIdentityDescription
): Promise<string> {
    const availableCourses = await listAvailableCourses()

    const course = availableCourses.find(
        (item) =>
            item.uiLanguage === parameters.sourceLanguageCode &&
            item.languageCode === parameters.targetLanguageCode
    )

    if (course === undefined) {
        notFound()
    }

    return course.id
}

export async function getCourseDetail(courseId: string): Promise<{
    id: string
    languageCode: string
    uiLanguage: string
    specialCharacters: string[]
    targetLanguage: {
        name: string
    }
    modules: CourseModule[]
}> {
    const data = await getCourseMetadataByJsonPath(courseId)

    return {
        id: courseId,
        languageCode: data.languageCode,
        uiLanguage: data.uiLanguage,
        specialCharacters: data.specialCharacters ?? [],
        targetLanguage: {
            name: data.languageName,
        },
        modules: data.modules ?? [],
    }
}

export async function getSkillDetail(
    courseId: string,
    skillSlug: string
): Promise<SkillDetail> {
    const metadata = await getCourseMetadataByJsonPath(courseId)
    let foundSkill: SkillSummary | undefined

    for (const courseModule of metadata.modules) {
        const match = courseModule.skills.find(
            (skill) => skill.practiceHref === skillSlug
        )
        if (match) {
            foundSkill = match
            break
        }
    }

    if (!foundSkill) {
        notFound()
    }

    const challengePath = path.join(
        getCourseFolder(courseId),
        'challenges',
        `${skillSlug}.json`
    )
    const rawPayload = await fs.promises.readFile(challengePath, 'utf8')
    const parsedPayload = JSON.parse(rawPayload) as SkillChallengesPayload

    const enrichedChallenges: Challenge[] = [
        ...parsedPayload.challenges,
        ...(courseId === 'korean-from-english'
            ? (koreanSupplementalChallenges[skillSlug] ?? [])
            : []),
    ].map((challenge) => {
        if (challenge.type === 'listeningExercise') {
            return {
                ...challenge,
                hasLocalAudio: localAudioExists(challenge.audio),
            }
        }
        return challenge
    })

    let introductionMarkdown: string | undefined
    if (foundSkill.introduction) {
        const introPath = path.join(
            getCourseFolder(courseId),
            'introduction',
            foundSkill.introduction
        )
        if (fs.existsSync(introPath)) {
            introductionMarkdown = await fs.promises.readFile(introPath, 'utf8')
        }
    }

    return {
        skill: foundSkill,
        payload: {
            ...parsedPayload,
            challenges: enrichedChallenges,
        },
        introductionMarkdown,
    }
}

export async function listAllSkillRouteParameters(): Promise<
    Array<{
        sourceLanguageCode: string
        targetLanguageCode: string
        skillSlug: string
    }>
> {
    const courses = await listAvailableCourses()
    const routeParameters: Array<{
        sourceLanguageCode: string
        targetLanguageCode: string
        skillSlug: string
    }> = []

    for (const course of courses) {
        const metadata = await getCourseMetadataByJsonPath(course.id)
        for (const courseModule of metadata.modules) {
            for (const skill of courseModule.skills) {
                routeParameters.push({
                    sourceLanguageCode: course.uiLanguage,
                    targetLanguageCode: course.languageCode,
                    skillSlug: skill.practiceHref,
                })
            }
        }
    }

    return routeParameters
}
