import { test, expect } from '@playwright/test'

test('only the Korean course is available to learners', async ({ page }) => {
    await page.goto('/')

    await expect(
        page.getByRole('heading', { name: 'SNU Korean 1A (Chapter 4 & 5)' })
    ).toBeVisible()
    await expect(page.getByText('Test Language')).toHaveCount(0)
})
