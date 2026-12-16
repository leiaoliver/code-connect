import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type TestInfo } from '@playwright/test'

const pages = [
  { path: '/login', heading: 'Login' },
  { path: '/cadastro', heading: 'Cadastro' },
]

const viewports = {
  mobile: { width: 360, height: 800 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1920, height: 1080 },
}

/** Every level A and AA rule, from WCAG 2.0 to 2.2. */
const wcagAA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function open(page: Page, { path, heading }: (typeof pages)[number]) {
  await page.goto(path)
  await expect(page.getByRole('heading', { name: heading })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function expectNoAxeViolations(page: Page, testInfo: TestInfo) {
  const { violations, incomplete } = await new AxeBuilder({ page }).withTags(wcagAA).analyze()

  // axe could not decide these on its own: they do not fail the test, but need a human look.
  for (const { id, help, nodes } of incomplete) {
    const targets = nodes.map((node) => node.target.join(' ')).join(', ')
    testInfo.annotations.push({ type: 'manual review', description: `${id}: ${help} (${targets})` })
  }
  await testInfo.attach('axe-results', {
    body: JSON.stringify({ violations, incomplete }, null, 2),
    contentType: 'application/json',
  })

  const summary = violations.map(({ id, impact, help, nodes }) => ({
    id,
    impact,
    help,
    nodes: nodes.map((node) => `${node.target.join(' ')}: ${node.failureSummary}`),
  }))
  expect(summary).toEqual([])
}

for (const target of pages) {
  test.describe(target.path, () => {
    for (const [name, viewport] of Object.entries(viewports)) {
      test.describe(name, () => {
        test.use({ viewport })

        test('has no axe violations when empty', async ({ page }, testInfo) => {
          await open(page, target)
          await expectNoAxeViolations(page, testInfo)
        })

        test('has no axe violations when filled in', async ({ page }, testInfo) => {
          await open(page, target)
          for (const input of await page.locator('input:not([type=checkbox])').all()) await input.fill('ana@example.com')
          await page.getByRole('checkbox').check()
          await expectNoAxeViolations(page, testInfo)
        })
      })
    }

    test('reflows at 320px without horizontal scrolling (1.4.10)', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 })
      await open(page, target)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
      expect(await clippedElements(page)).toEqual([])
    })

    test('keeps its content with increased text spacing (1.4.12)', async ({ page }) => {
      await page.setViewportSize(viewports.mobile)
      await open(page, target)
      await page.addStyleTag({
        content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
          p { margin-bottom: 2em !important; }`,
      })
      expect(await clippedElements(page)).toEqual([])
    })

    test('reaches every control with Tab and shows the focus (2.1.1, 2.4.7)', async ({ page }) => {
      await open(page, target)
      const controls = page.locator('a[href], button, input')
      const total = await controls.count()
      expect(total).toBeGreaterThan(0)

      const withoutIndicator: string[] = []
      for (let i = 0; i < total; i++) {
        await page.keyboard.press('Tab')
        await expect(controls.nth(i)).toBeFocused()
        const { html, visible } = await controls.nth(i).evaluate((element) => {
          const { outlineStyle, outlineWidth, boxShadow } = getComputedStyle(element)
          return {
            html: element.outerHTML.slice(0, 120),
            visible: (outlineStyle !== 'none' && parseFloat(outlineWidth) > 0) || boxShadow !== 'none',
          }
        })
        if (!visible) withoutIndicator.push(html)
      }
      expect(withoutIndicator).toEqual([])
    })
  })
}

test('each page has its own title (2.4.2)', async ({ page }) => {
  const titles: string[] = []
  for (const target of pages) {
    await open(page, target)
    titles.push(await page.title())
  }
  expect(new Set(titles).size, `titles: ${titles.join(' | ')}`).toBe(pages.length)
})

/** Text that crosses the sides of the form card, where it would be cut off or leave the layout. */
function clippedElements(page: Page) {
  return page.evaluate(() => {
    const card = document.querySelector('main h1')!.closest('main > div')!.getBoundingClientRect()
    return [...document.querySelectorAll('main > div :is(h1, p, a, label, button, span, input)')]
      .filter((element) => {
        const box = element.getBoundingClientRect()
        return box.left < card.left - 1 || box.right > card.right + 1 || element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0
      })
      .map((element) => element.outerHTML.slice(0, 120))
  })
}
