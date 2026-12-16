import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const viewports = {
  mobile: { width: 360, height: 800 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1920, height: 1080 },
}
const wcagAA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const post = (id: number) => ({
  id: String(id),
  title: 'Formulários acessíveis em React',
  description: 'Como associar rótulos e mensagens de erro aos campos.',
  tags: ['React', 'Acessibilidade'],
  thumbnailUrl: null,
  author: { id: 'u1', name: 'Julio Martins', username: 'julio' },
  likesCount: 12,
  commentsCount: 3,
  likedByMe: id === 1,
  createdAt: '2026-12-16T12:00:00.000Z',
})

/** Opens the feed with made-up posts: these tests run without the API. */
async function openFeed(page: Page, { signedIn = false } = {}) {
  if (signedIn) await page.addInitScript(() => sessionStorage.setItem('code-connect.access-token', 'jwt'))
  await page.route('**/api/tags?*', (route) => route.fulfill({ json: [{ name: 'React', postsCount: 2 }] }))
  await page.route('**/api/posts?*', (route) =>
    route.fulfill({ json: { items: [post(1), post(2)], meta: { page: 1, limit: 10, totalItems: 12, totalPages: 2 } } }),
  )
  await page.goto('/?tag=React')
  await expect(page.getByRole('article')).toHaveCount(2)
  await page.evaluate(() => document.fonts.ready)
}

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagAA).analyze()
  expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.failureSummary) }))).toEqual([])
}

for (const [name, viewport] of Object.entries(viewports)) {
  test.describe(name, () => {
    test.use({ viewport })

    test('the feed has no axe violations', async ({ page }) => {
      await openFeed(page)
      await expectNoAxeViolations(page)
    })

    test('the publish dialog has no axe violations', async ({ page }) => {
      await openFeed(page, { signedIn: true })
      await page.getByRole('button', { name: 'Publicar' }).click()
      await expect(page.getByRole('dialog', { name: 'Publicar' })).toBeVisible()
      await expectNoAxeViolations(page)
    })
  })
}

test('reflows at 320px without horizontal scrolling (1.4.10)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openFeed(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('the publish dialog takes the focus, closes with Esc and gives it back (2.1.2, 2.4.3)', async ({ page }) => {
  await openFeed(page, { signedIn: true })
  const trigger = page.getByRole('button', { name: 'Publicar' })
  await trigger.click()
  const dialog = page.getByRole('dialog')
  expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
})
