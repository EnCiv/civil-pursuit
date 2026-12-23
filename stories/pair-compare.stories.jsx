import PairCompare from '../app/components/pair-compare'
import { onDoneDecorator } from './common'
import { expect, within, userEvent, waitFor } from 'storybook/test'
import React, { useState } from 'react'

const getOnDoneCalls = args => args?.onDone?.mock?.calls || []
const getLatestOnDone = args => getOnDoneCalls(args).at(-1)?.[0]

export default {
  component: PairCompare,
  args: {},
  decorators: [onDoneDecorator],
}

const whyRankList = [
  { why: { _id: '1', subject: 'Reliable buses connect residents to work', description: 'Frequent routes and dependable schedules help people reach jobs, school, and essential services.' } },
  { why: { _id: '2', subject: 'Safe sidewalks make short trips possible', description: 'Continuous, accessible sidewalks let children, older adults, and people with mobility devices travel confidently.' } },
  { why: { _id: '3', subject: 'Affordable childcare keeps parents employed', description: 'More low-cost childcare options help parents maintain steady work and give young children a strong start.' } },
  { why: { _id: '4', subject: 'Libraries support learning at every age', description: 'Longer hours and useful programs give students and adults a welcoming place to study and build skills.' } },
  { why: { _id: '5', subject: 'Shade trees cool busy neighborhoods', description: 'Mature trees reduce heat on sidewalks and create more comfortable places to gather outdoors.' } },
  { why: { _id: '6', subject: 'Clean parks bring neighbors together', description: 'Well-maintained green spaces offer residents a safe place to exercise, relax, and meet one another.' } },
]

const rankedWhyRankList = [
  { why: { _id: '1', subject: 'Reliable buses connect residents to work', description: 'Frequent routes and dependable schedules help people reach jobs, school, and essential services.' }, rank: { _id: '11', parentId: '1', stage: 'why', category: 'most' } },
  { why: { _id: '2', subject: 'Safe sidewalks make short trips possible', description: 'Continuous, accessible sidewalks let children, older adults, and people with mobility devices travel confidently.' }, rank: { _id: '12', parentId: '2', stage: 'why', category: 'neutral' } },
  { why: { _id: '3', subject: 'Affordable childcare keeps parents employed', description: 'More low-cost childcare options help parents maintain steady work and give young children a strong start.' }, rank: { _id: '13', parentId: '3', stage: 'why', category: 'neutral' } },
  { why: { _id: '4', subject: 'Libraries support learning at every age', description: 'Longer hours and useful programs give students and adults a welcoming place to study and build skills.' }, rank: { _id: '14', parentId: '4', stage: 'why', category: 'neutral' } },
  { why: { _id: '5', subject: 'Shade trees cool busy neighborhoods', description: 'Mature trees reduce heat on sidewalks and create more comfortable places to gather outdoors.' }, rank: { _id: '15', parentId: '5', stage: 'why', category: 'neutral' } },
  { why: { _id: '6', subject: 'Clean parks bring neighbors together', description: 'Well-maintained green spaces offer residents a safe place to exercise, relax, and meet one another.' }, rank: { _id: '16', parentId: '6', stage: 'why', category: 'neutral' } },
]
export const sixPoints = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList,
  },
}

export const sixPointsRanked = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: rankedWhyRankList,
  },
}

export const NeitherWithTwoCardsNoWinner = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: whyRankList.slice(0, 2),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await waitFor(() => canvas.getByRole('button', { name: 'Neither' })))
    await waitFor(() => {
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(canvas.queryByText('Useful')).not.toBeInTheDocument()
      expect(canvas.queryByText('Not useful')).not.toBeInTheDocument()
      expect(getLatestOnDone(args)).toEqual({ valid: false, value: null })
    })
  },
}

export const NoWinner = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: whyRankList.map((item, index) => ({
      ...item,
      rank: { _id: `neutral-${index}`, parentId: item.why._id, stage: 'why', category: 'neutral' },
    })),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await waitFor(() => {
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(getOnDoneCalls(args)[0]?.[0]).toMatchObject({ valid: false, value: null })
    })
  },
}

export const empty = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
  },
  pointList: [],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await waitFor(() => {
      expect(getOnDoneCalls(args)).toHaveLength(1)
      expect(getLatestOnDone(args)).toEqual({ valid: true, value: undefined })
    })
    expect(canvas.queryByRole('button', { name: 'Neither' })).not.toBeInTheDocument()
    expect(canvas.queryByRole('button', { name: 'Useful' })).not.toBeInTheDocument()
    expect(canvas.queryByRole('button', { name: 'Not useful' })).not.toBeInTheDocument()
  },
}

export const onePointCanBeUsefulStartOverNotUseful = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [whyRankList[0]],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const Useful = await waitFor(() => canvas.getByRole('button', { name: 'Useful' }))
    await userEvent.click(Useful)
    await waitFor(() => {
      expect(getOnDoneCalls(args)[0]?.[0]).toMatchObject({
        valid: true,
        value: {
          // _id will be auto generated
          category: 'most',
          parentId: '1',
          stage: 'why',
        },
      })
    })
    const StartOver = await waitFor(() => canvas.getByRole('button', { name: 'Start Over' }))
    await userEvent.click(StartOver)
    await waitFor(() => {
      expect(getOnDoneCalls(args)[1]?.[0]).toMatchObject({
        valid: false,
        value: null,
      })
    })
    const NotUseful = await waitFor(() => canvas.getByRole('button', { name: 'Not useful' }))
    await userEvent.click(NotUseful)
    await waitFor(() => {
      expect(getLatestOnDone(args)).toEqual({ valid: false, value: null })
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(canvas.getByRole('button', { name: 'Start Over' })).toBeVisible()
    })
  },
}

export const onePointRankedGetsOnDone = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [rankedWhyRankList[0]],
  },
  play: async ({ canvasElement, args }) => {
    await waitFor(() => {
      expect(getOnDoneCalls(args)[0]?.[0]).toMatchObject({
        valid: true,
      })
    })
  },
}
export const twoPoints = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [whyRankList[0], whyRankList[1]],
  },
}

export const UserChoosesNoPoint = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [whyRankList[0], whyRankList[1], whyRankList[2]],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)

    await userEvent.click(await waitFor(() => canvas.getByRole('button', { name: 'Neither' })))

    await waitFor(() => {
      expect(canvas.queryAllByTitle(/Choose as more important:/)).toHaveLength(1)
      expect(canvas.getByRole('button', { name: 'Not useful' })).toBeVisible()
    })

    await userEvent.click(canvas.getByRole('button', { name: 'Not useful' }))

    await waitFor(() => {
      const latest = getLatestOnDone(args)
      expect(latest).toBeDefined()
      expect(latest).toEqual({
        valid: false,
        value: null,
      })
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(canvas.getByRole('button', { name: 'Start Over' })).toBeVisible()
    })
  },
}

const runPairCompareActionSequence = async (canvas, actions, expectedChoices) => {
  for (const [actionIndex, action] of actions.entries()) {
    if (expectedChoices) {
      await waitFor(() => {
        const titles = canvas.queryAllByTitle(/Choose as more important:/).map(choice => choice.getAttribute('title'))
        expect(titles).toEqual(expectedChoices[actionIndex].map(index => `Choose as more important: ${whyRankList[index].why.subject}`))
        if (titles.length === 1) expect(canvas.getByRole('button', { name: 'Not useful' })).toBeVisible()
      })
    }
    const startOverBefore = canvas.queryByRole('button', { name: 'Start Over' })
    const noWinnerBefore = canvas.queryByText('No winner')
    if (startOverBefore || noWinnerBefore) break

    const neither = canvas.queryByRole('button', { name: 'Neither' })
    const choices = canvas.queryAllByTitle(/Choose as more important:/)
    const choicesBefore = choices.map(choice => choice.getAttribute('title')).join('|')
    const notUseful = canvas.queryByRole('button', { name: 'Not useful' })

    if (action === 'neither' && neither) await userEvent.click(neither)
    else if (action === 'neither' && notUseful) await userEvent.click(notUseful)
    else if (action !== 'neither' && notUseful) await userEvent.click(canvas.getByRole('button', { name: 'Useful' }))
    else if (action !== 'neither' && choices.length === 2) await userEvent.click(action === 'left' ? choices[0] : choices[1])
    else throw new Error(`No selectable action remained for '${action}' before Pair Compare reached an end state`)

    await waitFor(() => {
      const startOver = canvas.queryByRole('button', { name: 'Start Over' })
      const noWinner = canvas.queryByText('No winner')
      const choicesNow = canvas.queryAllByTitle(/Choose as more important:/)
      const choicesNowTitles = choicesNow.map(choice => choice.getAttribute('title')).join('|')
      expect(Boolean(startOver || noWinner || choicesNowTitles !== choicesBefore || canvas.queryByRole('button', { name: 'Not useful' }))).toBe(true)
    })
  }

  await waitFor(() => {
    const startOver = canvas.queryByRole('button', { name: 'Start Over' })
    const noWinner = canvas.queryByText('No winner')
    expect(Boolean(startOver || noWinner)).toBe(true)
    expect(canvas.queryByRole('button', { name: 'Neither' })).not.toBeInTheDocument()
    expect(canvas.queryByRole('button', { name: 'Useful' })).not.toBeInTheDocument()
    expect(canvas.queryByRole('button', { name: 'Not useful' })).not.toBeInTheDocument()
  })
}

export const repeatedNeitherTest = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)

    await runPairCompareActionSequence(canvas, ['neither', 'left', 'neither', 'left', 'neither', 'left', 'neither'])
    await waitFor(() => {
      expect(canvas.getByText('Clean parks bring neighbors together')).toBeVisible()
      expect(getLatestOnDone(args)).toMatchObject({ valid: true, value: { parentId: '6', category: 'most' } })
    })
  },
}

export const alternatingChoosingAndNeitherToEnd = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await runPairCompareActionSequence(canvas, ['left', 'neither', 'right', 'left', 'neither', 'right', 'neither'])
    await waitFor(() => {
      expect(canvas.getByText('Clean parks bring neighbors together')).toBeVisible()
      expect(getLatestOnDone(args)).toMatchObject({ valid: true, value: { parentId: '6', category: 'most' } })
    })
  },
}

export const mixedChoosingAndNeitherToEnd = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await runPairCompareActionSequence(canvas, ['neither', 'left', 'left', 'neither', 'right', 'neither', 'left'])
    await waitFor(() => {
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(getLatestOnDone(args)).toEqual({ valid: false, value: null })
    })
  },
}

export const allNeitherToEnd = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await runPairCompareActionSequence(canvas, ['neither', 'neither', 'neither'])

    await waitFor(() => {
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(canvas.getByRole('button', { name: 'Start Over' })).toBeVisible()
      expect(getLatestOnDone(args)).toEqual({ valid: false, value: null })
    })
  },
}

export const finalSinglePointNeitherToEnd = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: whyRankList.slice(0, 3),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)

    await runPairCompareActionSequence(canvas, ['neither', 'neither'])

    await waitFor(() => {
      expect(canvas.getByText('No winner')).toBeVisible()
      expect(canvas.getByRole('button', { name: 'Start Over' })).toBeVisible()
      expect(canvas.queryByRole('button', { name: 'Neither' })).not.toBeInTheDocument()
      expect(canvas.queryByRole('button', { name: 'Useful' })).not.toBeInTheDocument()
      expect(canvas.queryByRole('button', { name: 'Not useful' })).not.toBeInTheDocument()
      expect(getLatestOnDone(args)).toEqual({ valid: false, value: null })
    })
  },
}

export const RandomizedComparisonsWithRestart = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    let randomState = 1729
    const nextAction = () => {
      randomState = (randomState * 48271) % 2147483647
      return ['left', 'right', 'neither'][randomState % 3]
    }

    for (let round = 0; round < 10; round++) {
      let left = 0
      let right = 1
      let next = 2
      let winner = null
      const actions = []
      const expectedChoices = []
      const callsBeforeRound = getOnDoneCalls(args).length

      while (left !== null || right !== null) {
        const action = nextAction()
        actions.push(action)
        expectedChoices.push([left, right].filter(index => index !== null))

        if (left === null || right === null) {
          winner = action === 'neither' ? null : left ?? right
          break
        }

        if (action === 'neither') {
          const first = next < whyRankList.length ? next++ : null
          const second = next < whyRankList.length ? next++ : null
          if (left > right) {
            right = first
            left = second
          } else {
            left = first
            right = second
          }
        } else if (action === 'left') {
          if (next >= whyRankList.length) {
            winner = left
            break
          }
          right = next++
        } else {
          if (next >= whyRankList.length) {
            winner = right
            break
          }
          left = next++
        }
      }

      await runPairCompareActionSequence(canvas, actions, expectedChoices)
      await waitFor(() => {
        expect(getOnDoneCalls(args).length).toBeGreaterThan(callsBeforeRound)
        if (winner === null) {
          expect(canvas.getByText('No winner')).toBeVisible()
          expect(getLatestOnDone(args)).toEqual({ valid: false, value: null })
        } else {
          expect(canvas.getByText(whyRankList[winner].why.subject)).toBeVisible()
          expect(getLatestOnDone(args)).toMatchObject({ valid: true, value: { parentId: whyRankList[winner].why._id, category: 'most' } })
        }
      })

      const callsBeforeReset = getOnDoneCalls(args).length
      await userEvent.click(canvas.getByRole('button', { name: 'Start Over' }))
      await waitFor(() => {
        expect(canvas.getByTitle(`Choose as more important: ${whyRankList[0].why.subject}`)).toBeVisible()
        expect(canvas.getByTitle(`Choose as more important: ${whyRankList[1].why.subject}`)).toBeVisible()
        expect(getOnDoneCalls(args).length).toBeGreaterThan(callsBeforeReset)
        expect(getLatestOnDone(args)).toMatchObject({ valid: false, value: null })
      })
    }
  },
}

export const onDoneTest = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [whyRankList[0], whyRankList[1], whyRankList[2], whyRankList[3]],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const Point1 = await waitFor(() => canvas.getByTitle('Choose as more important: Reliable buses connect residents to work'))
    await userEvent.click(Point1)
    await waitFor(() => {
      const calls = getOnDoneCalls(args)
      if (!calls[0]) throw new Error(`[after click Point1] onDone.calls[0] undefined — total calls: ${calls.length}`)
      expect(calls[0][0]).toMatchObject({
        valid: false,
        value: {
          // _id will be auto generated
          category: 'neutral',
          parentId: '2',
          stage: 'why',
        },
      })
    })
    // Wait for the childcare reason to be in the visible clickable button (not the disabled hidden
    // transition container). asyncSleep(500) races with the component's own 500ms
    // transition timer; getByTitle only matches the <button title="Choose as more
    // important: childcare-reason title, which only renders when idxRight=2 is committed.
    const Point3 = await waitFor(() => canvas.getByTitle('Choose as more important: Affordable childcare keeps parents employed'))
    await userEvent.click(Point3)
    await waitFor(() => {
      const calls = getOnDoneCalls(args)
      if (!calls[1]) throw new Error(`[after click Point3] onDone.calls[1] undefined — total calls: ${calls.length}, calls[0]: ${JSON.stringify(calls[0])}`)
      expect(calls[1][0]).toMatchObject({
        valid: false,
        value: {
          // _id will be auto generated
          category: 'neutral',
          parentId: '1',
          stage: 'why',
        },
      })
    })
    // Same: wait for the library reason to be in the clickable button position
    const Point4 = await waitFor(() => canvas.getByTitle('Choose as more important: Libraries support learning at every age'))
    await userEvent.click(Point4)
    await waitFor(() => {
      const calls = getOnDoneCalls(args)
      if (!calls[2]) throw new Error(`[after click Point4] onDone.calls[2] undefined — total calls: ${calls.length}`)
      expect(calls[2][0]).toMatchObject({
        valid: false,
        value: {
          // _id will be auto generated
          category: 'neutral',
          parentId: '3',
          stage: 'why',
        },
      })
    })
    await waitFor(() => {
      const calls = getOnDoneCalls(args)
      if (!calls[3]) throw new Error(`[after click Point4, waiting for call 3] onDone.calls[3] undefined — total calls: ${calls.length}`)
      expect(calls[3][0]).toMatchObject({
        valid: true,
        value: {
          // _id will be auto generated
          category: 'most',
          parentId: '4',
          stage: 'why',
        },
      })
    })
  },
}

export const OnePointRankedInitially = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [rankedWhyRankList[0]],
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await waitFor(() => {
      expect(canvas.getByRole('button', { name: 'Start Over' })).toBeVisible()
      expect(getOnDoneCalls(args)[0]?.[0]).toMatchObject({
        valid: true,
      })
    })
  },
}

export const OnePointRankedAfterFirstRendered = {
  args: {
    mainPoint: {
      subject: 'Global Warming',
      description: 'Climate change and global warming',
    },
    whyRankList: [whyRankList[0]],
  },
  decorators: [
    (Story, context) => {
      const [updatedList, setUpdatedList] = useState(null)
      const [renderCount, setRenderCount] = useState(0)

      React.useEffect(() => {
        setUpdatedList([rankedWhyRankList[0]])
      }, [])

      return (
        <>
          <button type="button" onClick={() => setRenderCount(count => count + 1)}>Rerender story {renderCount}</button>
          <Story args={{ ...context.args, whyRankList: updatedList || context.args.whyRankList }} />
        </>
      )
    },
  ],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await waitFor(() => {
      expect(canvas.getByRole('button', { name: 'Start Over' })).toBeVisible()
      expect(getOnDoneCalls(args)[0]?.[0]).toMatchObject({
        valid: true,
      })
    })
    await userEvent.click(canvas.getByRole('button', { name: 'Rerender story 0' }))
    await waitFor(() => {
      expect(canvas.getByRole('button', { name: 'Rerender story 1' })).toBeVisible()
      expect(getOnDoneCalls(args)).toHaveLength(1)
    })
  },
}
