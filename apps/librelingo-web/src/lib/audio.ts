'use client'

export type PlayAudioOptions = {
    text: string
    languageCode: string
    audioId?: string
    hasLocalAudio?: boolean
    rate?: number
    onStart?: () => void
    onEnd?: () => void
}

let activeAudio: HTMLAudioElement | undefined

function getVoiceQualityScore(
    voice: SpeechSynthesisVoice,
    languageTag: string
) {
    const name = voice.name.toLowerCase()
    const isExactLanguage =
        voice.lang.toLowerCase() === languageTag.toLowerCase()
    const isHighQuality =
        /natural|neural|premium|enhanced|online|siri|sunhi/.test(name)
    return (isExactLanguage ? 100 : 0) + (isHighQuality ? 50 : 0)
}

export function stopAllSpeech(): void {
    if (activeAudio) {
        activeAudio.pause()
        activeAudio.currentTime = 0
        activeAudio = undefined
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        cancelWebSpeech()
    }
}

// Calling cancel() and then speak() straight away can make Safari and
// Chrome drop the new sentence, so only cancel when something is queued.
function cancelWebSpeech() {
    const synth = window.speechSynthesis
    if (synth.speaking || synth.pending) synth.cancel()
}

export function speakWithWebSpeech(
    text: string,
    languageTag: string,
    rate = 0.85,
    onStart?: () => void,
    onEnd?: () => void
): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onEnd?.()
        return false
    }

    cancelWebSpeech()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = languageTag
    utterance.rate = rate

    const voices = window.speechSynthesis.getVoices()
    const baseLanguage = languageTag.split('-')[0].toLowerCase()
    const matchingVoice = voices
        .filter((voice) => voice.lang.toLowerCase().startsWith(baseLanguage))
        .sort(
            (left, right) =>
                getVoiceQualityScore(right, languageTag) -
                getVoiceQualityScore(left, languageTag)
        )[0]

    if (matchingVoice) {
        utterance.voice = matchingVoice
    }

    utterance.addEventListener('start', () => {
        onStart?.()
    })
    utterance.addEventListener('end', () => {
        onEnd?.()
    })
    utterance.addEventListener('error', () => {
        onEnd?.()
    })

    onStart?.()
    // Speech can be left paused after the tab was in the background.
    window.speechSynthesis.resume()
    window.speechSynthesis.speak(utterance)
    return true
}

export function playCourseAudio({
    text,
    languageCode,
    audioId,
    hasLocalAudio = false,
    rate = 0.85,
    onStart,
    onEnd,
}: PlayAudioOptions): void {
    if (typeof window === 'undefined') {
        return
    }

    stopAllSpeech()

    if (hasLocalAudio && audioId) {
        const audio = new Audio(`/voice/${audioId}.mp3`)
        activeAudio = audio
        audio.addEventListener('play', () => onStart?.())
        audio.addEventListener('ended', () => {
            activeAudio = undefined
            onEnd?.()
        })
        audio.addEventListener('error', () => {
            activeAudio = undefined
            if (languageCode === 'ko' && text) {
                speakWithWebSpeech(text, 'ko-KR', rate, onStart, onEnd)
            } else {
                onEnd?.()
            }
        })
        void audio.play().catch(() => {
            if (languageCode === 'ko' && text) {
                speakWithWebSpeech(text, 'ko-KR', rate, onStart, onEnd)
            } else {
                onEnd?.()
            }
        })
        return
    }

    if (languageCode === 'ko' && text) {
        speakWithWebSpeech(text, 'ko-KR', rate, onStart, onEnd)
        return
    }

    if (text) {
        speakWithWebSpeech(text, languageCode, rate, onStart, onEnd)
    }
}

export function playDialogueSequence(
    texts: string[],
    languageCode: string,
    rate = 0.85,
    onIndexChange?: (index?: number) => void
): () => void {
    let cancelled = false

    const playNext = (index: number) => {
        if (cancelled || index >= texts.length) {
            onIndexChange?.()
            return
        }
        onIndexChange?.(index)
        const targetLang = languageCode === 'ko' ? 'ko-KR' : languageCode
        const started = speakWithWebSpeech(
            texts[index],
            targetLang,
            rate,
            undefined,
            () => {
                if (!cancelled) {
                    setTimeout(() => playNext(index + 1), 280)
                }
            }
        )
        if (!started) {
            onIndexChange?.()
        }
    }

    stopAllSpeech()
    playNext(0)

    return () => {
        cancelled = true
        stopAllSpeech()
        onIndexChange?.()
    }
}

export function playFeedbackSound(
    kind: 'correct' | 'wrong' | 'complete'
): void {
    if (typeof window === 'undefined') {
        return
    }
    const AudioContextConstructor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext

    if (!AudioContextConstructor) {
        return
    }

    try {
        const context = new AudioContextConstructor()
        const now = context.currentTime

        const playTone = (
            frequency: number,
            startOffset: number,
            duration: number,
            type: OscillatorType = 'sine',
            gainValue = 0.08
        ) => {
            const oscillator = context.createOscillator()
            const gain = context.createGain()
            oscillator.type = type
            oscillator.frequency.setValueAtTime(frequency, now + startOffset)
            gain.gain.setValueAtTime(gainValue, now + startOffset)
            gain.gain.exponentialRampToValueAtTime(
                0.001,
                now + startOffset + duration
            )
            oscillator.connect(gain)
            gain.connect(context.destination)
            oscillator.start(now + startOffset)
            oscillator.stop(now + startOffset + duration)
        }

        if (kind === 'correct') {
            playTone(523.25, 0, 0.12)
            playTone(659.25, 0.09, 0.18)
        } else if (kind === 'wrong') {
            playTone(260, 0, 0.14, 'triangle', 0.07)
            playTone(210, 0.11, 0.2, 'triangle', 0.07)
        } else {
            playTone(523.25, 0, 0.12)
            playTone(659.25, 0.1, 0.12)
            playTone(783.99, 0.2, 0.25)
        }

        setTimeout(() => {
            void context.close().catch(() => {})
        }, 600)
    } catch {
        // Ignore audio context autoplay errors
    }
}
