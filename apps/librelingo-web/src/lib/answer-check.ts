export function normalizeAnswerText(text: string): string {
    return text
        .trim()
        .replaceAll(/[!,.?~]/g, '')
        .replaceAll(/\s+/g, ' ')
        .toLowerCase()
}

export function levenshteinDistance(source: string, target: string): number {
    const rows = source.length + 1
    const cols = target.length + 1
    const matrix: number[][] = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => 0)
    )

    for (let row = 0; row < rows; row += 1) {
        matrix[row][0] = row
    }
    for (let col = 0; col < cols; col += 1) {
        matrix[0][col] = col
    }

    for (let row = 1; row < rows; row += 1) {
        for (let col = 1; col < cols; col += 1) {
            const cost = source[row - 1] === target[col - 1] ? 0 : 1
            matrix[row][col] = Math.min(
                matrix[row - 1][col] + 1,
                matrix[row][col - 1] + 1,
                matrix[row - 1][col - 1] + cost
            )
        }
    }

    return matrix[source.length][target.length]
}

export function evaluateTextAnswer(
    userInput: string,
    acceptedAnswers: string[],
    allowOneTypo = true
): { correct: boolean; suggestion: string } {
    const normalizedInput = normalizeAnswerText(userInput)
    if (!normalizedInput) {
        return { correct: false, suggestion: '' }
    }

    for (const candidate of acceptedAnswers) {
        const normalizedCandidate = normalizeAnswerText(candidate)
        if (normalizedInput === normalizedCandidate) {
            return { correct: true, suggestion: '' }
        }
    }

    if (allowOneTypo) {
        for (const candidate of acceptedAnswers) {
            const normalizedCandidate = normalizeAnswerText(candidate)
            if (
                normalizedCandidate.length >= 3 &&
                levenshteinDistance(normalizedInput, normalizedCandidate) <= 1
            ) {
                return {
                    correct: true,
                    suggestion: `Correct spelling: ${candidate}`,
                }
            }
        }
    }

    return { correct: false, suggestion: '' }
}

export function shuffleArray<T>(items: T[]): T[] {
    const copy = [...items]
    for (let index = copy.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1))
        const temporary = copy[index]
        copy[index] = copy[swapIndex]
        copy[swapIndex] = temporary
    }
    return copy
}

export function deterministicShuffle<T>(items: T[], seed: string): T[] {
    const copy = [...items]
    let hash = 2_166_136_261
    for (let index = 0; index < seed.length; index += 1) {
        hash ^= seed.codePointAt(index) ?? 0
        hash = Math.imul(hash, 16_777_619)
    }

    const nextRandom = () => {
        hash += 0x6D_2B_79_F5
        let t = Math.imul(hash ^ (hash >>> 15), 1 | hash)
        t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
        return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
    }

    for (let index = copy.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(nextRandom() * (index + 1))
        const temporary = copy[index]
        copy[index] = copy[swapIndex]
        copy[swapIndex] = temporary
    }
    return copy
}
