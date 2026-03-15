import { useRef, useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
import { getTodayKey } from '../../utils/dateMethods'
import { HydrationProps, BottleVisualStateProps } from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'
import { BottleCounter } from './BottleCounter'

export const HydrationTracker = () => {
  const todayKey = getTodayKey()
  const [hydration, setHydration] = useState<HydrationProps>({
    totalOz: 0,
    goal: HYDRATION.DEFAULT_GOAL,
  })

  const [currentBottleOz, setCurrentBottleOz] = useState(0)

  const resetTimeoutRef = useRef<number | null>(null)
  const bottleRef = useRef<HTMLDivElement | null>(null)
  /* --- --- --- --- load --- --- --- --- */
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(
          `http://localhost:3001/entries/${todayKey}/hydration`
        )

        if (!res.ok) {
          setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
          setCurrentBottleOz(0)
          return
        }

        const data = await res.json()
        setHydration(data ?? { totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })

        if (data?.totalOz) {
          setCurrentBottleOz(data.totalOz % HYDRATION.BOTTLE_SIZE)
        }
      } catch {
        setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
      }
    }

    loadData()
  }, [todayKey])

  /* --- --- --- --- visual state --- --- --- --- */
  const bottleVisualState: BottleVisualStateProps =
    currentBottleOz === 0
      ? 'empty'
      : currentBottleOz === HYDRATION.BOTTLE_SIZE
        ? 'full'
        : currentBottleOz < HYDRATION.NEAR_EMPTY
          ? 'near-empty'
          : currentBottleOz > HYDRATION.NEAR_FULL
            ? 'near-full'
            : 'mid'

  // const bottleState: BottleFillStateProps =
  //   currentBottleOz === 0
  //     ? 'empty'
  //     : currentBottleOz === HYDRATION.BOTTLE_SIZE
  //       ? 'full'
  //       : 'partial'

  //** start log hovered elements */
  //TODO REMOVE TEMP: log hovered elements
  useEffect(() => {
    const handleMouseOver = () => {
      if (bottleRef.current) {
        console.log('Element:', bottleRef.current)
        console.log('Classes:', bottleRef.current.className)
      }
    }

    const bottleElement = bottleRef.current
    if (bottleElement) {
      bottleElement.addEventListener('mouseover', handleMouseOver)
    }

    return () => {
      if (bottleElement) {
        bottleElement.removeEventListener('mouseover', handleMouseOver)
      }
    }
  }, [bottleVisualState])

  /** end experimentsal hovered elements */
  /* --- --- --- --- handlers --- --- --- --- */
  // live movement: just update
  const handleSliderChange = (newOz: number) => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }

    setCurrentBottleOz(newOz)
  }

  // commit on release: update totals
  const handleSliderCommit = (newOz: number) => {
    setCurrentBottleOz(newOz)

    setHydration((prev) => {
      const completedBottles = Math.floor(prev.totalOz / HYDRATION.BOTTLE_SIZE)

      const newTotal = completedBottles * HYDRATION.BOTTLE_SIZE + newOz

      // if (newOz >= HYDRATION.BOTTLE_SIZE) {
      // if (newOz === HYDRATION.BOTTLE_SIZE) {
      //   // if full, briefly delay reset, allowing slider to be visually at max
      //   setTimeout(() => {
      //     setCurrentBottleOz(0)
      //   }, 200)
      // }

      /** optimistic update */
      const oldTotal = prev.totalOz
      const optimisticHydration = { ...prev, totalOz: newTotal }

      debouncePatchTotalOunces(todayKey, newTotal).catch((err) => {
        console.error('PATCH failed, reverting:', err)

        // revert both states
        setHydration((prevHydration) => ({
          ...prevHydration,
          totalOz: oldTotal,
        }))
        setCurrentBottleOz(oldTotal % HYDRATION.BOTTLE_SIZE)
      })

      return optimisticHydration
    })
  }

  // cleanup on unmount
  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current)
      }
    }
  }, [])

  const completedBottles = Math.floor(hydration.totalOz / HYDRATION.BOTTLE_SIZE)

  const colorClass = 'blue'

  return (
    <>
      <div className='hydration-tracker'>
        {/* main interaction zone */}
        <div className='hydration-main'>
          <div
            ref={bottleRef}
            className={`bottle-container ${colorClass}`}
            data-visual={bottleVisualState}
          >
            {/* interactive bottle slider */}
            <div className={'bottle-cap bcsr'} />
            <div
              className={`bottle-overflow-div bcsr is-${bottleVisualState}`}
            />

            <Slider.Root
              className='bottle-slider-root bcsr'
              orientation='vertical'
              step={2}
              value={[currentBottleOz]}
              min={0}
              max={HYDRATION.BOTTLE_SIZE}
              onValueChange={([val]) => handleSliderChange(val)}
              onValueCommit={([val]) => handleSliderCommit(val)}
            >
              <Slider.Track className='bottle-slider-track'>
                <Slider.Range
                  className={`bottle-slider-range is-${bottleVisualState}`}
                />
                {/* ${currentBottleOz < 32 ? 'empty' : 'full'}`}
                /> */}
                <Slider.Thumb
                  className={`bottle-thumb is-${bottleVisualState}`}
                />
              </Slider.Track>
            </Slider.Root>
          </div>

          <div className='hydration-metrics'>
            <div className='current-oz'>
              {currentBottleOz} / {HYDRATION.BOTTLE_SIZE} oz
            </div>
            <div className='total-oz'>
              Total: {hydration.totalOz} / {hydration.goal} oz
            </div>
          </div>
        </div>

        {/* tally zone */}
        <div className='hydration-tallies'>
          <BottleCounter
            dateKey={todayKey}
            dailyTotalOz={hydration.totalOz}
            setDailyTotalOz={(total) =>
              setHydration((prev) => ({ ...prev, totalOz: total }))
            }
            completed={completedBottles}
          />
        </div>
      </div>
    </>
  )
}

// load hydration for today
// useEffect(() => {
//   const loadData = async () => {
//     try {
//       const res = await fetch(
//         `http://localhost:3001/entries/${todayKey}/hydration`
//       )

//       if (!res.ok) {
//         console.log('Failed to fetch hydration data:', res.status)
//         setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
//         setCurrentBottleOz(0)
//       } else {
//         const data = await res.json()

//         setHydration(data ?? { totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })

//         if (data?.totalOz) {
//           setCurrentBottleOz(data.totalOz % HYDRATION.BOTTLE_SIZE)
//         }
//       }
//     } catch (err) {
//       console.error('Failed to load hydration data:', err)
//       setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
//     }
//   }

//   loadData()
// }, [todayKey])

/**
 * /** view listening elements */
/**
 * const BottleView = ({ colorClass, currentBottleOz }) => {
  const bottleVisualState = getBottleVisualState(currentBottleOz)
  const bottleRef = useRef(null)

  useEffect(() => {
    const handleMouseOver = () => {
      if (bottleRef.current) {
        console.log('Element:', bottleRef.current)
        console.log('Classes:', bottleRef.current.className)
      }
    }

    const bottleElement = bottleRef.current

    if (bottleElement) {
      bottleElement.addEventListener('mouseover', handleMouseOver)
    }

    return () => {
      if (bottleElement) {
        bottleElement.removeEventListener('mouseover', handleMouseOver)
      }
    }
  }, [bottleVisualState])
}*/
/** end experiment */

// cap
// slider
// root
// bcsr
