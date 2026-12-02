// https://github.com/EnCiv/civil-pursuit/issues/101
// https://github.com/EnCiv/civil-pursuit/issues/243
// https://github.com/EnCiv/civil-pursuit/issues/331

'use strict'
import React, { useState, useEffect } from 'react'
import { createUseStyles } from 'react-jss'
import StatusBadge from './status-badge'
import Theme from './theme'
import cx from 'classnames'

const statusToBadge = {
  complete: { name: 'Complete', status: 'Complete' },
  inprogress: { name: 'In Progress', status: 'Progress' },
  pending: { name: 'Pending', status: 'Pending' },
}

const RoundTracker = ({ roundsStatus = [], className, ...otherProps }) => {
  const classes = useStyles()

  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.matchMedia(`(max-width: ${Theme.condensedWidthBreakPoint})`) : false)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${Theme.condensedWidthBreakPoint})`)
    const handleResize = () => {
      setIsMobile(mediaQuery.matches)
    }

    setIsMobile(mediaQuery.matches)
    setIsInitialized(true)

    mediaQuery.addEventListener('change', handleResize)
    return () => {
      mediaQuery.removeEventListener('change', handleResize)
    }
  }, [])

  if (!isInitialized) {
    // Render nothing until the initial check is done
    return null
  }

  const renderRounds = () => {
    if (roundsStatus.length === 0) {
      return <div className={classes.emptyMessage}>No rounds available</div>
    }

    const currentRoundIndex = roundsStatus.findIndex(status => status === 'inProgress')
    const lastRound = roundsStatus.length - 1

    let visibleRounds = []

    if (roundsStatus.length === 1) {
      visibleRounds = [0]
    } else if (isMobile) {
      // Just show the current round and the last round
      if (currentRoundIndex == lastRound) {
        visibleRounds = [lastRound - 1, lastRound]
      } else {
        visibleRounds = [currentRoundIndex, lastRound]
      }
    } else {
      if (currentRoundIndex === 0) {
        visibleRounds = [currentRoundIndex, currentRoundIndex + 1, lastRound]
      } else if (currentRoundIndex === lastRound) {
        visibleRounds = [currentRoundIndex - 2, currentRoundIndex - 1, currentRoundIndex]
      } else {
        visibleRounds = [currentRoundIndex - 1, currentRoundIndex, lastRound]
      }
    }

    return roundsStatus.map((status, index) => {
      // Only render visible rounds
      if (visibleRounds.includes(index)) {
        const badgeInfo = statusToBadge[status.toLowerCase()]
        const isCurrentRound = status.toLowerCase() === 'inprogress'

        const metaIndex = visibleRounds.indexOf(index)

        const nextRound = new Set(visibleRounds).size > 1 ? visibleRounds[metaIndex + 1] : undefined

        let lineType = classes.lineInvisible

        if (nextRound - index == 1) {
          lineType = classes.lineSolid
        } else {
          lineType = classes.lineDashed
        }

        return (
          <React.Fragment key={index}>
            <div className={classes.roundContainer}>
              <div className={classes.roundHeader}>
                <div className={cx(classes.roundNumber, isCurrentRound && classes.currentRoundNumber)}>Round {index + 1}</div>
              </div>
              <StatusBadge name={badgeInfo.name} status={badgeInfo.status} uniform className={cx(isCurrentRound && classes.currentBadge)} />
            </div>
            {nextRound > 0 && <div className={cx(classes.lineBase, lineType)} />}
          </React.Fragment>
        )
      }
    })
  }

  return (
    <div className={cx(classes.centerWrapper, className)} {...otherProps}>
      <div className={classes.roundTrackerWrapper}>
        <div className={classes.roundTracker}>{renderRounds()}</div>
      </div>
    </div>
  )
}

const useStyles = createUseStyles(theme => ({
  centerWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  roundTrackerWrapper: {
    backgroundColor: 'transparent',
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: {
      width: '100%',
    },
  },
  roundTracker: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    flexDirection: 'row',
    margin: '1.625rem 4.1875rem 1.625rem 4.1875rem',
    gap: '5.1875rem',
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      margin: '1.625rem 0',
      gap: '0.5rem',
    },
  },
  roundContainer: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: {
      flexDirection: 'column',
      alignItems: 'center',
      flex: '0 1 8rem',
      minWidth: 0,
      '& > span': {
        maxWidth: '100%',
      },
    },
  },
  roundHeader: {
    display: 'flex',
    alignItems: 'center',
  },
  roundNumber: {
    position: 'relative',
    zIndex: 2,
    color: theme.colors.title,
    fontFamily: `${theme.font.fontFamily}, sans-serif`,
    fontSize: '1rem',
    fontWeight: 600,
    lineHeight: 1.25,
    textAlign: 'center',
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: {
      marginBottom: '0.25rem',
    },
  },
  currentRoundNumber: {
    color: theme.colors.primaryButtonBlue,
    fontWeight: 700,
  },
  lineBase: {
    position: 'relative',
    zIndex: 0,
    transform: 'translateY(0.875rem)',
    width: '3.375rem',
    height: '0rem',
    borderBottomWidth: '0.125rem',
    borderBottomColor: theme.colors.encivGray,
    borderBottomStyle: 'solid',
    margin: '-3.75rem',
    [`@media (max-width: ${theme.condensedWidthBreakPoint})`]: {
      width: '2rem',
      flexShrink: 0,
      margin: 0,
      transform: 'translateY(1rem)',
    },
  },

  lineSolid: {
    borderBottomStyle: 'solid',
  },
  lineDashed: {
    borderBottomStyle: 'dashed',
  },

  lineInvisible: {
    borderBottomColor: 'transparent',
  },

  currentBadge: {
    boxShadow: '0 0.125rem 0 rgba(6, 51, 92, 0.12), 0 0.3rem 0.65rem rgba(6, 51, 92, 0.16)',
    transform: 'translateY(-0.0625rem)',
    '@media (prefers-reduced-motion: reduce)': {
      transform: 'none',
    },
  },

  emptyMessage: {
    fontSize: '1rem',
    color: theme.colors.textPrimary,
  },
}))

export default RoundTracker
