// https://github.com/EnCiv/civil-pursuit/issues/61
// https://github.com/EnCiv/civil-pursuit/issues/215
// https://github.com/EnCiv/civil-pursuit/blob/main/docs/late-sign-up-spec.md

'use strict'
import React, { useState, useEffect, useMemo } from 'react'
import { createUseStyles } from 'react-jss'
import ReviewPoint from '../review-point'
import { useDeliberationContext, useLocalStorageIfAvailable } from '../deliberation-context'
import useFetchDemInfo from '../hooks/use-fetch-dem-info'
import StepIntro from '../step-intro'
import { Level } from 'react-accessible-headings'
import { useRankByParentId } from './rank'
import cx from 'classnames'
import { ChevronDown } from '../../svgr'

export default function RerankStep(props) {
  const { onDone, round } = props
  const { data, upsert } = useDeliberationContext()
  const storageAvailable = useLocalStorageIfAvailable()
  const fetchDemInfo = useFetchDemInfo()
  const handleOnDone = ({ valid, value, delta }) => {
    let onNext
    if (delta) {
      upsert({ postRankByParentId: { [delta.parentId]: delta }, roundCompleteData: { [round]: undefined } }) // clear any previous roundCompleteData for this round
      if (!storageAvailable) {
        window.socket.emit('upsert-rank', delta)
      }
    }
    if (valid) {
      const shownStatementIds = {} // only change objects in shownStatementIds if they have changed
      const idRanks = data.reducedPointList.map(point_group => {
        const pointId = point_group.point._id
        const rank = (delta?.parentId === pointId ? delta : data.postRankByParentId[pointId])?.category === 'most' ? 1 : 0
        if (data.uInfo[round]?.shownStatementIds?.[pointId]?.rank !== rank) {
          shownStatementIds[pointId] = structuredClone(data.uInfo[round]?.shownStatementIds?.[pointId] || {})
          shownStatementIds[pointId].rank = rank
        } // else only need to change what's different
        return { [pointId]: rank }
      })
      // Store onNext data in context state instead of calling finish-round here
      // The intermission step will handle finish-round via batch-upsert API
      onNext = () => {
        console.info('onNext upsert ...')
        const groupings = data.groupIdsLists || []
        // Save final round state to context (and localStorage via context)
        // Store idRanks for intermission to use in batch-upsert
        upsert({
          uInfo: { [round]: { shownStatementIds, groupings } }, // only one upsert but it can have all the data
          roundCompleteData: { [round]: { idRanks, groupings } },
        }) // two separate upserts will cause a timing error

        // If user already has email, call batch-upsert immediately
        // Otherwise, intermission will prompt for email and call batch-upsert then
        if (data.user?.email) {
          // Filter pointById to only include user's own points (matching userId or 'unknown')
          const myPointById = Object.fromEntries(Object.entries(data.pointById || {}).filter(([id, point]) => point.userId === data.userId || point.userId === 'unknown'))

          const batchData = {
            discussionId: data.discussionId,
            round,
            email: data.user.email,
            data: {
              myPointById, // Only user's points (filtered from pointById)
              myWhyByCategoryByParentId: data.myWhyByCategoryByParentId || {},
              preRankByParentId: data.preRankByParentId || {},
              postRankByParentId: data.postRankByParentId || {},
              whyRankByParentId: data.whyRankByParentId || {},
              groupIdsLists: groupings,
              jsformData: data.jsformData || {},
              idRanks,
            },
          }
          //at the moment that onNext is instantiated, the upsert({ postRankByParentId: { [delta.parentId]: delta } }) above is not present in data
          if (delta) batchData.data.postRankByParentId = { ...batchData.data.postRankByParentId, [delta.parentId]: delta } // ensure latest delta is included
          window.socket.emit('batch-upsert-deliberation-data', batchData, response => {
            if (response?.error) {
              console.error('batch-upsert failed:', response.error)
            } else {
              // only after the data has been sent to the server and succeeded, mark the round as finished locally
              upsert({
                uInfo: { [round]: { finished: true } },
              })
              console.log('batch-upsert succeeded:', response)
            }
          })
        }
      }
    }
    onDone({ valid, value, onNext })
  }

  // fetch previous data
  useEffect(() => {
    // on the browser, do this once and only once when this component is first rendered
    const { discussionId, reducedPointList } = data
    if (!reducedPointList || !reducedPointList.length) return // nothing to do
    window.socket.emit(
      'get-user-post-ranks-and-top-ranked-whys',
      discussionId,
      round,
      reducedPointList.map(point_group => point_group.point._id),
      result => {
        if (!result) return // there was an error
        const { ranks, whys } = result
        //if (!ranks.length && !whys.length) return // nothing to do
        const postRankByParentId = ranks.reduce((postRankByParentId, rank) => ((postRankByParentId[rank.parentId] = rank), postRankByParentId), {})
        const whysByCategoryByParentId = whys.reduce((wXpXc, w) => (wXpXc[w.category][w.parentId] ? wXpXc[w.category][w.parentId].push(w) : (wXpXc[w.category][w.parentId] = [w]), wXpXc), { most: {}, least: {} })
        upsert({ postRankByParentId, whysByCategoryByParentId })

        // Fetch dem-info for parent points and all why points
        const whyIds = whys.map(w => w._id)
        fetchDemInfo(whyIds)
      }
    )
  }, [round, data.reducedPointList])

  const topWhysByCategoryByParentId = useMemo(() => {
    const topWhysByCategoryByParentId = data.reducedPointList?.reduce(
      (tWxCxP, { point, group }) => {
        ;['most', 'least'].forEach(category => {
          tWxCxP[category][point._id] = data.whysByCategoryByParentId?.[category]?.[point._id] || []
          if (data.myWhyByCategoryByParentId?.[category]?.[point._id] && !tWxCxP[category][point._id].some(p => p._id === data.myWhyByCategoryByParentId[category][point._id]._id))
            tWxCxP[category][point._id].push(data.myWhyByCategoryByParentId[category][point._id])
        })
        return tWxCxP
      },
      { most: {}, least: {} }
    ) || { most: {}, least: {} }
    return topWhysByCategoryByParentId
  }, [data.reducedPointList, data.whysByCategoryByParentId, data.myWhyByCategoryByParentId])
  return (
    <Rerank {...props} reducedPointList={data.reducedPointList} topWhysByCategoryByParentId={topWhysByCategoryByParentId} postRankByParentId={data.postRankByParentId} round={round} discussionId={data.discussionId} onDone={handleOnDone} />
  )
}

// table to map from data model properties, to the Rank Strings shown in the UI
const toRankString = {
  undefined: '',
  most: 'Most',
  least: 'Least',
  neutral: 'Neutral',
}

// table to map from UI's Rank Strings to the data model prpoerty names
const rankStringToCategory = Object.entries(toRankString).reduce((rS2C, [key, value]) => {
  if (key === 'undefined') return rS2C // rankStringToCategory[''] will be undefined
  rS2C[value] = key
  return rS2C
}, {})

export function Rerank(props) {
  const { reducedPointList, postRankByParentId, topWhysByCategoryByParentId, onDone = () => {}, className, round, discussionId, stepIntro } = props
  const [currentIndex, setCurrentIndex] = useState(0)
  const [navigationDirection, setNavigationDirection] = useState(1)
  // this component manages the rank doc so we keep a local copy
  // if it's changed from above, we use the setter to cause a rerender
  // if it's changed from below (by the user) we mutate the state so we don't cause a rerender

  const [vStateByPointId, setVStateByPointId] = useState(() => {
    const vStateByPointId = {}
    let firstDisabled = false
    for (const pointGroup of reducedPointList || []) {
      vStateByPointId[pointGroup.point._id] = postRankByParentId?.[pointGroup.point._id]?.category ? 'enabled' : firstDisabled ? 'disabled' : ((firstDisabled = true), 'open')
    }
    return vStateByPointId
  })

  const validAndPercentDone = (reducedPointList, rankByParentId) => {
    if (!reducedPointList) return { valid: false, value: 0 }
    let doneCount = 0
    for (const pointGroup of reducedPointList || []) {
      if (rankByParentId[pointGroup.point._id]?.category) doneCount++
    }
    const percentDone = reducedPointList.length ? doneCount / reducedPointList.length : 1
    return { valid: percentDone >= 1, value: percentDone }
  }
  const [rankByParentId, handleRankPoint] = useRankByParentId(discussionId, round, 'post', reducedPointList, postRankByParentId, validAndPercentDone, onDone)
  const handleRankAndVState = (point, result) => {
    handleRankPoint(point, result)
    setVStateByPointId(prev => {
      const newVStateByPointId = {}
      let pointUpdated = false
      let updated = false
      let newPointUpdated = false
      for (const pG of reducedPointList) {
        if (pG.point._id === point._id) {
          newVStateByPointId[pG.point._id] = result.valid ? (result.value && prev[pG.point._id] === 'open' ? 'open' : 'enabled') : newVStateByPointId[pG.point._id] === 'open' ? 'disabled' : 'open'
          pointUpdated = true
          updated = newVStateByPointId[pG.point._id] !== prev[pG.point._id] ? true : updated
          newPointUpdated = !result.valid && newVStateByPointId[pG.point._id] === 'open' ? true : newPointUpdated
        } else if (pointUpdated && !newPointUpdated && prev[pG.point._id] && !rankByParentId[pG.point._id]?.category) {
          newVStateByPointId[pG.point._id] = 'open'
          updated = true
          newPointUpdated = true
        } else {
          newVStateByPointId[pG.point._id] = prev[pG.point._id]
        }
      }
      if (!newPointUpdated) {
        for (const pG of reducedPointList) {
          if (newVStateByPointId[pG.point._id] !== 'open' && !rankByParentId[pG.point._id]?.category) {
            newVStateByPointId[pG.point._id] = 'open'
            newPointUpdated = true
            updated = true
            break
          }
        }
      }
      return updated ? newVStateByPointId : prev
    })
  }

  const classes = useStylesFromThemeFunction()

  // first time through should call onDone if there are reviewPoints to notify parent of valid status
  useEffect(() => {
    if (reducedPointList) onDone(validAndPercentDone(reducedPointList, rankByParentId))
  }, [])

  useEffect(() => {
    setCurrentIndex(index => Math.min(index, Math.max((reducedPointList?.length || 1) - 1, 0)))
  }, [reducedPointList])

  if (!reducedPointList) return null // nothing ready yet

  const currentPointIndex = Math.min(currentIndex, Math.max(reducedPointList.length - 1, 0))
  const currentPoint = reducedPointList[currentPointIndex]?.point
  const navigateToPoint = direction => {
    const nextIndex = Math.max(0, Math.min(reducedPointList.length - 1, currentPointIndex + direction))
    const nextPointId = reducedPointList[nextIndex].point._id
    setNavigationDirection(direction)
    setCurrentIndex(nextIndex)
    setVStateByPointId(previous => ({ ...previous, [nextPointId]: 'open' }))
  }

  return (
    <div className={cx(classes.reviewPointsContainer, className)}>
      <StepIntro {...stepIntro} />
      {currentPoint ? (
        <>
          <Level value={2}>
            <div key={currentPoint._id} className={cx(classes.reviewPoint, navigationDirection > 0 ? classes.slideInFromRight : classes.slideInFromLeft)}>
              <ReviewPoint
                point={currentPoint}
                leftPointList={topWhysByCategoryByParentId['most']?.[currentPoint._id] || []}
                rightPointList={topWhysByCategoryByParentId['least']?.[currentPoint._id] || []}
                rank={toRankString[rankByParentId[currentPoint._id]?.category]}
                onDone={result => handleRankAndVState(currentPoint, result)}
                vState={vStateByPointId[currentPoint._id]}
              />
            </div>
          </Level>
          <nav className={classes.navigation} aria-label={`Review navigation: ${currentPoint.subject}`}>
            <button type="button" className={classes.navigationButton} onClick={() => navigateToPoint(-1)} disabled={currentPointIndex === 0} title="Previous response" aria-label="Previous response">
              <ChevronDown className={classes.previousIcon} />
            </button>
            <span className={classes.counter} aria-live="polite">{currentPointIndex + 1} / {reducedPointList.length}</span>
            <button type="button" className={classes.navigationButton} onClick={() => navigateToPoint(1)} disabled={currentPointIndex === reducedPointList.length - 1} title="Next response" aria-label="Next response">
              <ChevronDown className={classes.nextIcon} />
            </button>
          </nav>
        </>
      ) : (
        <p>Nothing to review. Hit Next to continue.</p>
      )}
    </div>
  )
}

const useStylesFromThemeFunction = createUseStyles(theme => ({
  reviewPointsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
    paddingLeft: '0.2rem', // room for the shadow around the points
    paddingRight: '0.8rem',
    marginBottom: '1rem', // for box shadow of children
  },
  reviewPoint: {
    width: '100%',
    minWidth: 0,
    willChange: 'transform, opacity',
  },
  slideInFromRight: {
    animation: `$reviewSlideInFromRight ${theme.motion.carousel} ${theme.motion.carouselEase} both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  slideInFromLeft: {
    animation: `$reviewSlideInFromLeft ${theme.motion.carousel} ${theme.motion.carouselEase} both`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  },
  '@keyframes reviewSlideInFromRight': {
    from: { opacity: 0, transform: 'translateX(1.5rem)' },
    to: { opacity: 1, transform: 'translateX(0)' },
  },
  '@keyframes reviewSlideInFromLeft': {
    from: { opacity: 0, transform: 'translateX(-1.5rem)' },
    to: { opacity: 1, transform: 'translateX(0)' },
  },
  navigation: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '1.5rem',
  },
  navigationButton: {
    width: '2.75rem',
    height: '2.75rem',
    padding: '0.5rem',
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: theme.colors.primaryButtonBlue,
    backgroundColor: theme.colors.white,
    border: `0.125rem solid ${theme.colors.primaryButtonBlue}`,
    borderRadius: '0.5rem',
    cursor: 'pointer',
    transition: `transform ${theme.motion.fast} ${theme.motion.standardEase}`,
    '&:hover:not(:disabled)': {
      transform: 'translateY(-0.08rem)',
    },
    '&:active:not(:disabled)': {
      transform: 'translateY(0.04rem)',
    },
    '&:focus-visible': {
      outline: theme.focusOutline,
    },
    '&:disabled': {
      color: theme.colors.disableGray,
      borderColor: theme.colors.disableSecBorderGray,
      cursor: 'not-allowed',
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
      '&:hover, &:active': {
        transform: 'none',
      },
    },
  },
  previousIcon: {
    transform: 'rotate(90deg)',
  },
  nextIcon: {
    transform: 'rotate(-90deg)',
  },
  counter: {
    minWidth: '3rem',
    textAlign: 'center',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
  },
}))
