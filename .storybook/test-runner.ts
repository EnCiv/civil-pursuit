import { setupPage } from '@storybook/test-runner'
import type { TestRunnerConfig } from '@storybook/test-runner'

/*
 * See https://storybook.js.org/docs/react/writing-tests/test-runner#test-hook-api-experimental
 * to learn more about the test-runner hooks API.
 */

/*
We have disable a11yConfig because we have been getting intermittent errors like this:
```
 FAIL  stories/tournament.stories.js (48.896 s)
  ● tournament › BatchUpsertInteractionTest › play-test

    page.evaluate: Execution context was destroyed, most likely because of a navigation

      21 |       console.warn('a11y tests disabled in .storybook/test-runner.ts')
      22 |     }
    > 23 |     const storyContext = await getStoryContext(page, context)
         |                                               ^
      24 |     return // just don't run a11y tests for now
      25 |     // Do not run a11y tests on disabled stories.
      26 |     if (storyContext.parameters?.a11y?.disable) {
```

The code below remains disabled; getStoryContext can fail when a story navigates.

const a11yConfig: TestRunnerConfig = {
  async preVisit(page) {
    await injectAxe(page)
  },
  async postVisit(page, context) {
    if (!a11yTestsDisabledMessage) {
      a11yTestsDisabledMessage = true
      console.warn('a11y tests disabled in .storybook/test-runner.ts')
    }
    const storyContext = await getStoryContext(page, context)
    return // just don't run a11y tests for now
    if (storyContext.parameters?.a11y?.disable) return
    await checkA11y(page, '#storybook-root')
  },
}

module.exports = a11yConfig
*/


const narrowViewportStoryIds = new Set([
  'tournament--round-tracker-inside-step-slider-mobile',
  'rerank-step--carousel-persists-ranks-mobile',
])
const originalViewports = new WeakMap<object, { width: number; height: number }>()

const config: TestRunnerConfig = {
  async prepare({ page, browserContext, testRunnerConfig }) {
    await page.route('**/__webpack_hmr**', route => route.fulfill({ status: 204 }))
    const iframeURL = new URL('iframe.html', process.env.TARGET_URL).toString()
    if (testRunnerConfig.getHttpHeaders) {
      await browserContext.setExtraHTTPHeaders(await testRunnerConfig.getHttpHeaders(iframeURL))
    }
    await page.goto(iframeURL, { waitUntil: 'domcontentloaded', timeout: 60000 })
  },
  async preVisit(page, context) {
    const previousViewport = originalViewports.get(page)
    if (previousViewport) {
      await page.setViewportSize(previousViewport)
      originalViewports.delete(page)
    }
    if (narrowViewportStoryIds.has(context.id)) {
      const viewport = page.viewportSize()
      if (viewport) originalViewports.set(page, viewport)
      await page.setViewportSize({ width: 320, height: 667 })
    }
    await page.emulateMedia({
      reducedMotion: context.id === 'pair-compare--randomized-comparisons-with-restart' ? 'reduce' : 'no-preference',
    })
    await page.evaluate(() => {
      const testWindow = window as any
      const nativeSetTimeout = window.setTimeout.bind(window)
      testWindow.setTimeout = (handler: TimerHandler, timeout = 0, ...args: any[]) => {
        if (timeout >= 2000) {
          console.warn(`[Storybook long wait] setTimeout(${timeout}ms)`, new Error().stack)
        }
        return nativeSetTimeout(handler, timeout, ...args)
      }
      const nativeSetInterval = window.setInterval.bind(window)
      testWindow.setInterval = (handler: TimerHandler, timeout = 0, ...args: any[]) => {
        if (timeout >= 2000) {
          console.warn(`[Storybook long wait] setInterval(${timeout}ms)`, new Error().stack)
        }
        return nativeSetInterval(handler, timeout, ...args)
      }
      testWindow.__storyTestErrors = []
      testWindow.__storyTestErrorHandler = (event: ErrorEvent) => {
        testWindow.__storyTestErrors.push(event.error?.stack || event.message)
      }
      testWindow.__storyTestRejectionHandler = (event: PromiseRejectionEvent) => {
        const reason = event.reason
        testWindow.__storyTestErrors.push(reason?.stack || String(reason))
      }
      window.addEventListener('error', testWindow.__storyTestErrorHandler)
      window.addEventListener('unhandledrejection', testWindow.__storyTestRejectionHandler)
    })
    const hasTestRunner = await page.evaluate(() => typeof (window as any).__test === 'function').catch(() => false)
    if (!hasTestRunner) await setupPage(page, page.context())
  },
  async postVisit(page, context) {
    const viewport = originalViewports.get(page)
    if (viewport) {
      await page.setViewportSize(viewport)
      originalViewports.delete(page)
    }
    const errors = await page.evaluate(() => {
      const testWindow = window as any
      const captured = testWindow.__storyTestErrors || []
      testWindow.__storyTestErrors = []
      return captured
    }).catch(() => [])
    if (errors.length) {
      throw new Error(`Story page error in ${context.title}/${context.name}:\n${errors.join('\n')}`)
    }
  },
}

module.exports = config
