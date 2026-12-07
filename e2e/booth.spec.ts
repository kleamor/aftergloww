import { expect, test } from '@playwright/test'

test('lands and opens the format settings below the Pages project path', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: /hold on to/i })).toBeVisible()
  await page.getByRole('button', { name: /enter the booth/i }).click()
  await expect(page.getByRole('heading', { name: /make it yours/i })).toBeVisible()
  await expect(page.getByRole('button', { name: /classic strip/i })).toBeVisible()
})

test('captures a real browser fake-camera frame and reaches review', async ({ page, context }) => {
  await context.grantPermissions(['camera'])
  await page.goto('./')
  await page.getByRole('button', { name: /enter the booth/i }).click()
  await page.getByRole('button', { name: '1', exact: true }).click()
  await page.getByLabel(/countdown/i).selectOption('3')
  await page.getByRole('button', { name: /enter the booth/i }).click()
  await expect(page.getByText('CAMERA READY')).toBeVisible({ timeout: 10_000 })
  await page.getByRole('button', { name: /start the session/i }).click()
  await expect(page.getByRole('heading', { name: /the lovely bits/i })).toBeVisible({
    timeout: 12_000,
  })
  await expect(page.getByAltText('Photo 1')).toBeVisible()
  await page.getByRole('button', { name: 'Retake this frame' }).click()
  await expect(page.getByText('CAMERA READY')).toBeVisible({ timeout: 10_000 })
  await page.getByRole('button', { name: /retake this frame · 1/i }).click()
  await expect(page.getByRole('heading', { name: /the lovely bits/i })).toBeVisible({
    timeout: 10_000,
  })
  await page.getByRole('button', { name: /make it yours/i }).click()
  await page.getByLabel(/a note on the back/i).fill('A day to keep')
  await page.getByRole('button', { name: 'Claret' }).click()
  await expect(page.getByText('A day to keep')).toBeVisible()
  await page.getByRole('button', { name: /print my memories/i }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /download print/i }).click()
  expect((await download).suggestedFilename()).toMatch(/afterglow-.*\.png/)
})
