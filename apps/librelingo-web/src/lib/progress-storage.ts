export const LEARNING_STORAGE_EVENT = 'librelingo-learning-state-changed'

export function isLearningStorageKey(key: string) {
    return (
        key.startsWith('librelingo-progress-') ||
        key.startsWith('librelingo-essay-draft-') ||
        key.startsWith('librelingo-session-')
    )
}

export function notifyLearningStorageChange(key: string) {
    window.dispatchEvent(
        new CustomEvent(LEARNING_STORAGE_EVENT, { detail: { key } })
    )
}
