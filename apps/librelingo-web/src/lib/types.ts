export type DictionaryToken = {
    word: string
    definition: string
}

export type CardsChallenge = {
    id: string
    type: 'cards'
    pictures?: string[] | null
    formInTargetLanguage: string
    meaningInSourceLanguage: string
    priority?: number
    group?: string
}

export type OptionsChallenge = {
    id: string
    type: 'options'
    formInTargetLanguage: string
    meaningInSourceLanguage: string
    priority?: number
    group?: string
}

export type ListeningChallenge = {
    id: string
    type: 'listeningExercise'
    answer: string
    meaning: string
    audio: string
    hasLocalAudio?: boolean
    priority?: number
    group?: string
}

export type ChipsChallenge = {
    id: string
    type: 'chips'
    translatesToSourceLanguage: boolean
    phrase: DictionaryToken[]
    chips: string[]
    solutions: string[][]
    formattedSolution: string
    priority?: number
    group?: string
}

export type ShortInputChallenge = {
    id: string
    type: 'shortInput'
    pictures?: string[] | null
    formInTargetLanguage: string[]
    phrase: DictionaryToken[]
    priority?: number
    group?: string
}

export type ParticleClozeChallenge = {
    id: string
    type: 'particleCloze'
    prompt: string
    sentenceBefore: string
    sentenceAfter: string
    translation: string
    options: string[]
    answer: string
    explanation: string
    priority?: number
    group?: string
}

export type QaInputChallenge = {
    id: string
    type: 'qaInput'
    mode: 'ask' | 'answer'
    prompt: string
    givenText: string
    givenTranslation: string
    hint?: string
    acceptedAnswers: string[]
    chips: string[]
    explanation: string
    priority?: number
    group?: string
}

export type ContextClozeChallenge = {
    id: string
    type: 'contextCloze'
    prompt: string
    sentenceBefore: string
    sentenceAfter: string
    translation: string
    options: string[]
    answer: string
    explanation: string
    priority?: number
    group?: string
}

export type PictureNamingChallenge = {
    id: string
    type: 'pictureNaming'
    emoji: string
    objectLabel: string
    prompt: string
    hint?: string
    acceptedAnswers: string[]
    priority?: number
    group?: string
}

export type DialogueLine = {
    id: string
    speaker: string
    text: string
    translation: string
}

export type DialogueOrderChallenge = {
    id: string
    type: 'dialogueOrder'
    prompt: string
    context: string
    lines: DialogueLine[]
    explanation: string
    priority?: number
    group?: string
}

export type EssayChecklistItem = {
    id: string
    label: string
    keywords: string[]
}

export type EssayBossChallenge = {
    id: string
    type: 'essayBoss'
    title: string
    prompt: string
    minChars: number
    maxChars: number
    checklist: EssayChecklistItem[]
    sampleEssay: string
    sampleTranslation: string
    sampleNotes: string[]
    priority?: number
    group?: string
}

export type Challenge =
    | CardsChallenge
    | OptionsChallenge
    | ListeningChallenge
    | ChipsChallenge
    | ShortInputChallenge
    | ParticleClozeChallenge
    | QaInputChallenge
    | ContextClozeChallenge
    | PictureNamingChallenge
    | DialogueOrderChallenge
    | EssayBossChallenge

export type SkillSummary = {
    id: string
    title: string
    practiceHref: string
    levels: number
    summary: string[]
    introduction?: string
    imageSet?: string[]
}

export type CourseModule = {
    title: string
    skills: SkillSummary[]
}

export type CourseMetadata = {
    languageName: string
    languageCode: string
    uiLanguage: string
    specialCharacters: string[]
    repositoryURL: string
    modules: CourseModule[]
}

export type SkillChallengesPayload = {
    id: string
    levels: number
    challenges: Challenge[]
}
