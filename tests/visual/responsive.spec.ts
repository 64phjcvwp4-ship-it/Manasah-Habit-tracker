import { expect, test, type Page } from '@playwright/test'

async function stabilizePageForSnapshot(page: Page) {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-duration: 0.001s !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.001s !important;
      }
      .prism {
        visibility: hidden !important;
      }
    `,
  })
  await page.evaluate(async () => {
    if ('fonts' in document) {
      await document.fonts.ready
    }
  })
}

async function assertNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }))
  expect(
    metrics.scrollWidth,
    `Horizontal overflow detected: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
  ).toBeLessThanOrEqual(metrics.innerWidth)
}

test.describe('iPad & Phone Visual Regression + PWA Offline/Timer Flows', () => {
  test('intro landing screen layout and visual snapshot', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: /Build daily habits/i }).waitFor({ state: 'visible' })
    await stabilizePageForSnapshot(page)
    // Allow the MetallicPaint intro reveal (1.6s) and SoapBubble shaders to settle
    await page.waitForTimeout(1800)
    await page.mouse.move(0, 0)
    await assertNoHorizontalOverflow(page)

    await expect(page).toHaveScreenshot('intro-screen.png')
  })

  test('dashboard habits, focus timer, notifications, analytics, and offline PWA', async ({ page, context }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('maloxie-demo-mode', '1')
    })

    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await page.locator('#habits').waitFor({ state: 'visible' })
    await stabilizePageForSnapshot(page)
    await assertNoHorizontalOverflow(page)

    // 1. Verify Web App Manifest and Service Worker registration for spotty connections
    const manifestResp = await page.request.get('/manifest.webmanifest')
    expect(manifestResp.ok()).toBe(true)
    const manifest = await manifestResp.json()
    expect(manifest.short_name).toBe('Maloxie')
    expect(manifest.display).toBe('standalone')
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === '192x192')).toBe(true)
    expect(manifest.icons.some((i: { sizes: string }) => i.sizes === '512x512')).toBe(true)

    const swReady = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false
      const reg = await navigator.serviceWorker.ready
      return Boolean(reg.active)
    })
    expect(swReady).toBe(true)

    // 1.5. Verify VAPID Web Push public key endpoint and SSRF endpoint rejection
    const vapidResp = await page.request.get('/api/push/vapid-public-key')
    expect(vapidResp.ok()).toBe(true)
    const vapidJson = await vapidResp.json()
    expect(typeof vapidJson.publicKey).toBe('string')
    expect(vapidJson.publicKey.length).toBeGreaterThan(20)

    const ssrfPushResp = await page.request.post('/api/push/subscribe', {
      data: {
        subscription: {
          endpoint: 'http://127.0.0.1:8080/internal-push',
          keys: { p256dh: 'dGVzdGtleTEyMzQ1Njc4OTAxMjM0NTY', auth: 'dGVzdGF1dGgxMjM0' },
        },
        tzOffsetMinutes: 0,
        reminders: [],
      },
    })
    expect(ssrfPushResp.status()).toBe(400)

    // Verify flexible weekly goal schedule badges appear on habit cards
    await expect(page.locator('.habit-schedule-pill', { hasText: '5x/wk' }).first()).toBeVisible()

    // 2. Start a 25m focus timer on a habit card & trigger notification alert toast
    const firstTimerBtn = page.getByRole('button', { name: /Start focus timer for Morning meditation/i })
    await firstTimerBtn.click()
    await page.getByRole('button', { name: '25m', exact: true }).click()

    const timerPanel = page.getByRole('region', { name: 'Active habit focus timer' })
    await expect(timerPanel).toBeVisible()
    await expect(timerPanel).toContainText('Morning meditation')

    await timerPanel.getByRole('button', { name: 'Pause' }).click()
    await timerPanel.getByRole('button', { name: 'Reset timer' }).click()
    await expect(timerPanel).toContainText('25:00')

    await page.getByRole('button', { name: 'Test alert' }).click()
    const toastRegion = page.getByRole('region', { name: 'Habit reminders and timer alerts' })
    await expect(toastRegion).toBeVisible()

    await page.locator('#habits').evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.mouse.move(0, 0)
    await page.waitForTimeout(250)
    await assertNoHorizontalOverflow(page)

    await expect(page).toHaveScreenshot('habits-timer-toast.png')

    // Dismiss toast and close timer before inspecting lower sections
    await toastRegion.getByRole('button', { name: /Dismiss alert/i }).first().click()
    await timerPanel.getByRole('button', { name: 'Cancel focus timer' }).click()

    // 3. Weekly completion analytics visual snapshot
    const weeklySection = page.locator('#weekly-completion')
    await page.mouse.move(0, 0)
    await weeklySection.scrollIntoViewIfNeeded()
    await weeklySection.locator('.recharts-responsive-container').waitFor({ state: 'visible' })
    await page.waitForTimeout(300)
    await assertNoHorizontalOverflow(page)

    await expect(weeklySection).toHaveScreenshot('weekly-completion-section.png')

    // 4. Progress gallery + 16-week / monthly calendar heatmap visual snapshot
    const progressSection = page.locator('#progress')
    await page.mouse.move(0, 0)
    await progressSection.scrollIntoViewIfNeeded()
    await progressSection.locator('.accordion-gallery').waitFor({ state: 'visible' })
    const heatmapCard = progressSection.getByRole('region', { name: 'Long-term calendar consistency heatmap' }).or(
      progressSection.locator('.calendar-heatmap-card')
    )
    await expect(heatmapCard).toBeVisible()
    await expect(heatmapCard.getByRole('grid', { name: '16-week habit heatmap' })).toBeVisible()

    // Toggle to Month view cleanly without overflow, then switch back for deterministic snapshot
    await heatmapCard.getByRole('button', { name: 'Month', exact: true }).click()
    await expect(heatmapCard.getByRole('grid', { name: 'Monthly habit calendar' })).toBeVisible()
    await assertNoHorizontalOverflow(page)
    await heatmapCard.getByRole('button', { name: '16 weeks', exact: true }).click()
    await expect(heatmapCard.getByRole('grid', { name: '16-week habit heatmap' })).toBeVisible()
    await page.mouse.move(0, 0)

    await page.waitForTimeout(300)
    await assertNoHorizontalOverflow(page)

    await expect(progressSection).toHaveScreenshot('progress-gallery-section.png')

    // 4.5. Verify flexible weekly habit creation (3 days / week) persists cleanly
    await page.locator('#habits').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Add habit' }).click()
    await page.getByLabel('New habit name').fill('Strength session')
    await page.getByLabel('Weekly habit goal').selectOption('3')
    await page.getByRole('button', { name: 'Create', exact: true }).click()
    await expect(page.locator('.habit-card', { hasText: 'Strength session' })).toBeVisible()
    await expect(page.locator('.habit-card', { hasText: 'Strength session' }).locator('.habit-schedule-pill')).toContainText('3x/wk · 0/3')

    // 5. Offline mode resilience + OfflineIndicator snapshot + cached reload
    await context.setOffline(true)
    await page.evaluate(() => window.dispatchEvent(new Event('offline')))

    const offlineBanner = page.getByRole('status').filter({ hasText: /Offline mode/i })
    await expect(offlineBanner).toBeVisible()
    await assertNoHorizontalOverflow(page)

    await expect(offlineBanner).toHaveScreenshot('offline-indicator.png')

    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.locator('#habits').waitFor({ state: 'visible' })
    await assertNoHorizontalOverflow(page)

    await context.setOffline(false)
  })
})
