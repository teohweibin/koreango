export const LEARNING_STORAGE_EVENT = 'librelingo-learning-state-changed'

/**
 * Records which signed-in account the browser's learning state belongs to,
 * so one learner's progress is never uploaded into another learner's account.
 */
export const SYNC_OWNER_KEY = 'librelingo-sync-owner'

const PROGRESS_PREFIX = 'librelingo-progress-'
const SESSION_PREFIX = 'librelingo-session-'

export type LearningStorageChangeDetail = {
    key: string
    removed: boolean
}

export function isLearningStorageKey(key: string) {
    return (
        key.startsWith(PROGRESS_PREFIX) ||
        key.startsWith('librelingo-essay-draft-') ||
        key.startsWith(SESSION_PREFIX)
    )
}

export function isProgressStorageKey(key: string) {
    return key.startsWith(PROGRESS_PREFIX)
}

export function isSessionStorageKey(key: string) {
    return key.startsWith(SESSION_PREFIX)
}

export function notifyLearningStorageChange(
    key: string,
    options: { removed?: boolean } = {}
) {
    window.dispatchEvent(
        new CustomEvent<LearningStorageChangeDetail>(LEARNING_STORAGE_EVENT, {
            detail: { key, removed: Boolean(options.removed) },
        })
    )
}

export function removeLearningStorageItem(key: string) {
    window.localStorage.removeItem(key)
    notifyLearningStorageChange(key, { removed: true })
}

export function getLocalLearningKeys() {
    return Array.from({ length: window.localStorage.length }, (_, index) =>
        window.localStorage.key(index)
    ).filter((key): key is string => Boolean(key && isLearningStorageKey(key)))
}

export function clearLocalLearningState() {
    for (const key of getLocalLearningKeys()) {
        window.localStorage.removeItem(key)
    }
    window.localStorage.removeItem(SYNC_OWNER_KEY)
}

function parseCounts(value: string) {
    const parsed: unknown = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new TypeError('Progress value is not an object')
    }
    return parsed as Record<string, number>
}

/**
 * Combines the browser's value with the cloud value for one key.
 * Course progress keeps the highest completion count per skill, so progress
 * made on either device survives. Other keys (sessions, essay drafts) take
 * the cloud value.
 */
export function mergeLearningValue(
    key: string,
    localValue: string,
    remoteValue: string
) {
    if (!isProgressStorageKey(key)) return remoteValue
    try {
        const remote = parseCounts(remoteValue)
        const merged = parseCounts(localValue)
        let changed = false
        for (const [skill, count] of Object.entries(remote)) {
            if (count > (merged[skill] ?? 0)) {
                merged[skill] = count
                changed = true
            }
        }
        // Keep the exact local text when the cloud adds nothing new.
        return changed ? JSON.stringify(merged) : localValue
    } catch {
        return remoteValue
    }
}
