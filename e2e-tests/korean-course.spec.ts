import { test, expect } from '@playwright/test'

test.describe('SNU Korean 1A (Chapter 4 & 5)', () => {
    test('course page, all 9 exam types, speechSynthesis ko-KR, and mobile Boss essay work with zero console errors', async ({
        page,
    }) => {
        const consoleErrors: string[] = []
        const pageErrors: string[] = []
        const failedRequests: string[] = []

        page.on('console', (message) => {
            if (message.type() === 'error') {
                consoleErrors.push(message.text())
            }
        })
        page.on('pageerror', (error) => {
            pageErrors.push(error.message)
        })
        page.on('response', (response) => {
            if (response.status() >= 400) {
                failedRequests.push(`${response.status()} ${response.url()}`)
            }
        })

        // Spy on window.speechSynthesis so we can verify ko-KR and rate 0.85
        await page.addInitScript(() => {
            const spokenCalls: Array<{
                text: string
                lang: string
                rate: number
            }> = []
            ;(
                window as unknown as {
                    __spokenCalls: typeof spokenCalls
                }
            ).__spokenCalls = spokenCalls

            if (typeof SpeechSynthesis !== 'undefined') {
                SpeechSynthesis.prototype.cancel = () => {}
                SpeechSynthesis.prototype.speak = (
                    utterance: SpeechSynthesisUtterance
                ) => {
                    spokenCalls.push({
                        text: utterance.text,
                        lang: utterance.lang,
                        rate: utterance.rate,
                    })
                    utterance.dispatchEvent(new Event('start'))
                    setTimeout(() => {
                        utterance.dispatchEvent(new Event('end'))
                    }, 30)
                }
            }
        })

        // 1. Home page shows SNU Korean 1A card
        await page.goto('/')
        await expect(
            page.getByRole('heading', { name: 'SNU Korean 1A (Chapter 4 & 5)' })
        ).toBeVisible()

        // 2. Navigate to course overview
        await page.goto('/en/courses/ko')
        await expect(
            page.getByRole('heading', { name: 'SNU Korean 1A (Chapter 4 & 5)' })
        ).toBeVisible()
        await expect(
            page.getByText('Chapter 4: Everyday Life (일상생활)')
        ).toBeVisible()
        await expect(
            page.getByText('Chapter 5: Restaurant (식당에서)')
        ).toBeVisible()
        await expect(page.getByText('复习已完成的关卡')).toBeVisible()
        await page.getByRole('button', { name: 'Switch to dark mode' }).click()
        await expect(page.locator('html')).toHaveClass(/dark/)

        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto('/en/courses/ko')
        await expect(page.getByText('学习地图')).toBeVisible()

        // 3. Test Type 1: Listening + auto ko-KR SpeechSynthesis (rate 0.85) + replay
        await page.goto(
            '/en/courses/ko/skills/4-1-daily-actions-particles?type=listeningExercise'
        )
        await expect(page.getByText('题型 1 · 听写 Listening')).toBeVisible()
        await page.getByRole('button', { name: /点击播放 \/ 重听/ }).click()

        const spoken = await page.evaluate(
            () =>
                (
                    window as unknown as {
                        __spokenCalls: Array<{
                            text: string
                            lang: string
                            rate: number
                        }>
                    }
                ).__spokenCalls
        )
        expect(spoken.length).toBeGreaterThanOrEqual(2)
        expect(spoken[0].lang).toBe('ko-KR')
        expect(spoken[0].rate).toBeCloseTo(0.85, 2)

        // 4. Test Type 2: Particle Cloze (에 vs 에서)
        await page.goto(
            '/en/courses/ko/skills/4-2-places-connectors?type=particleCloze'
        )
        await expect(
            page.getByText('题型 2 · 助词专项 Particles')
        ).toBeVisible()
        await page.getByRole('button', { name: '에', exact: true }).click()
        await page.getByRole('button', { name: 'Check Answer' }).click()
        await expect(page.getByText('정답입니다! Correct!')).toBeVisible()

        // 5. Test Type 3: Chips word reordering
        await page.goto(
            '/en/courses/ko/skills/4-2-places-connectors?type=chips'
        )
        await expect(
            page.getByText('题型 3 · 词句重组 Word Order')
        ).toBeVisible()

        // 6. Test Type 4: Write Question from Answer
        await page.goto(
            '/en/courses/ko/skills/4-1-daily-actions-particles?type=qaInput:ask'
        )
        await expect(
            page.getByText('题型 4 · 根据答案写问句 Write Question')
        ).toBeVisible()
        await page.locator('input[type="text"]').fill('한국어를 공부해요?')
        await page.getByRole('button', { name: 'Check Answer' }).click()
        await expect(page.getByText('정답입니다! Correct!')).toBeVisible()

        // 7. Test Type 5: Write Answer from Question
        await page.goto(
            '/en/courses/ko/skills/5-1-numbers-ordering?type=qaInput:answer'
        )
        await expect(
            page.getByText('题型 5 · 根据问题写答句 Write Answer')
        ).toBeVisible()
        await page.locator('input[type="text"]').fill('비빔밥 한 그릇 주세요.')
        await page.getByRole('button', { name: 'Check Answer' }).click()
        await expect(page.getByText('정답입니다! Correct!')).toBeVisible()

        // 8. Test Type 6: Context Cloze (Counters)
        await page.goto(
            '/en/courses/ko/skills/5-1-numbers-ordering?type=contextCloze'
        )
        await expect(
            page.getByText('题型 6 · 选词填充 Context Cloze')
        ).toBeVisible()
        await page.getByRole('button', { name: '한 잔', exact: true }).click()
        await page.getByRole('button', { name: 'Check Answer' }).click()
        await expect(page.getByText('정답입니다! Correct!')).toBeVisible()

        // 9. Test Type 7: Picture Naming
        await page.goto(
            '/en/courses/ko/skills/5-2-tastes-boss-essay?type=pictureNaming'
        )
        await expect(
            page.getByText('题型 7 · 看图写物品名称 Picture Naming')
        ).toBeVisible()
        await page.getByLabel('Korean answer').fill('불고기')
        await page.getByRole('button', { name: 'Check Answer' }).click()
        await expect(page.getByText('정답입니다! Correct!')).toBeVisible()

        // 10. Test Type 8: Dialogue Ordering
        await page.goto(
            '/en/courses/ko/skills/5-1-numbers-ordering?type=dialogueOrder'
        )
        await expect(
            page.getByText('题型 8 · 对话排序 Dialogue Ordering')
        ).toBeVisible()
        await page.getByRole('button', { name: 'Verify Order' }).click()
        await expect(
            page.getByRole('button', { name: 'Continue' })
        ).toBeVisible()

        // 11. Test Type 9: Boss Essay on Mobile Viewport (390x844)
        await page.setViewportSize({ width: 390, height: 844 })
        await page.goto(
            '/en/courses/ko/skills/5-2-tastes-boss-essay?type=essayBoss'
        )
        await expect(
            page.getByText('《나의 일상과 좋아하는 식당》')
        ).toBeVisible()
        await page.getByRole('button', { name: /📖 可折叠参考范文/ }).click()
        await page.getByRole('button', { name: '填入范文试读/修改' }).click()
        await expect(page.getByText(/141 \/ 100–150 자/)).toBeVisible()
        await page.getByRole('button', { name: '提交 Boss 作文' }).click()
        await expect(page.getByText('정답입니다! Correct!')).toBeVisible()

        expect(consoleErrors).toEqual([])
        expect(pageErrors).toEqual([])
        expect(failedRequests).toEqual([])
    })
})
