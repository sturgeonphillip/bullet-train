// Display.tsx
import { useRef, useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import type {
  HydrationProps,
  // BottleVisualStateProps,
} from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'
import { getTodayKey } from '../../utils/dateMethods'
import { debouncePatchTotalOz } from './debouncer/debouncePatchTotalOz'
import { BottleCounter } from './BottleCounter/BottleCounter'

const Display = () => {
  const todayKey = getTodayKey()

  const [currentBottleOz, setCurrentBottleOz] = useState(0)
  const [hydration, setHydration] = useState<HydrationProps>({
    totalOz: 0,
    goal: HYDRATION.DEFAULT_GOAL,
  })
  const resetTimeoutRef = useRef<number | null>(null)
  const bottleRef = useRef<HTMLDivElement | null>(null)

  const [completedBottles, setCompletedBottles] = useState(
    Math.floor(hydration.totalOz / HYDRATION.BOTTLE_SIZE)
  )

  /** --- --- load --- --- */
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(
          `http://localhost:3001/entries/${todayKey}/hydration`
        )

        console.log('load status:', res.status, 'todayKey:', todayKey)

        if (!res.ok) {
          setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
          setCurrentBottleOz(0)
          return
        }

        const data = await res.json()
        setHydration(data ?? { totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
        if (data?.totalOz) {
          setCurrentBottleOz(data.totalOz % HYDRATION.BOTTLE_SIZE)
          setCompletedBottles(Math.floor(data.totalOz / HYDRATION.BOTTLE_SIZE))
        }
      } catch {
        setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
      }
    }

    loadData()
  }, [todayKey])

  /* --- --- update visuals (css classes) --- --- */
  const bottleVisualState =
    currentBottleOz === 0
      ? 'empty'
      : currentBottleOz === HYDRATION.BOTTLE_SIZE
        ? 'full'
        : currentBottleOz < HYDRATION.NEAR_EMPTY
          ? 'near-empty'
          : currentBottleOz > HYDRATION.NEAR_FULL
            ? 'near-full'
            : 'mid'

  /** --- --- handlers --- --- */
  // live movements - update visuals
  const handleSliderChange = (newOz: number) => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }

    setCurrentBottleOz(newOz)
  }

  // commit on release - update data
  const handleSliderCommit = (newOz: number) => {
    setCurrentBottleOz(newOz)

    setHydration((prev) => {
      const bottles = Math.floor(prev.totalOz / HYDRATION.BOTTLE_SIZE)
      const newTotal = bottles * HYDRATION.BOTTLE_SIZE + newOz

      if (newOz === HYDRATION.BOTTLE_SIZE) {
        setTimeout(() => {
          setCurrentBottleOz(0)
        }, 200)
        setCompletedBottles(bottles + 1)
      }

      // optimistic update - revert if
      const oldTotalOz = prev.totalOz
      debouncePatchTotalOz(todayKey, newTotal).catch((err) => {
        console.error('PATCH failed, reverting. ERR:', err)
        setHydration((prevHydration) => ({
          ...prevHydration,
          totalOz: oldTotalOz,
        }))

        setCurrentBottleOz(oldTotalOz % HYDRATION.BOTTLE_SIZE)
        setCompletedBottles(Math.floor(oldTotalOz / HYDRATION.BOTTLE_SIZE))
      })

      return { ...prev, totalOz: newTotal }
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

  return (
    <>
      <div className='water-tracker'>
        {/* bottle interaction */}
        <div className='bottle-main'>
          <div
            ref={bottleRef}
            className={`bottle-container cerulean`}
            data-visual={bottleVisualState}
            style={
              {
                '--fill': currentBottleOz / HYDRATION.BOTTLE_SIZE,
              } as React.CSSProperties
            }
          >
            <div className={'bottle-cap'} />
            <div className={`bottle-overflow-div `} />
            {/* <div className={`bottle-overflow-div is-${bottleVisualState}`} /> */}

            <Slider.Root
              className='bottle-slider-root'
              orientation='vertical'
              step={2}
              value={[currentBottleOz]}
              min={0}
              max={HYDRATION.BOTTLE_SIZE}
              onValueChange={([val]) => handleSliderChange(val)}
              onValueCommit={([val]) => handleSliderCommit(val)}
            >
              <Slider.Track className='bottle-slider-track'>
                <Slider.Range className={`bottle-slider-range`} />
                {/* // className={`bottle-slider-range is-${bottleVisualState}`} */}
              </Slider.Track>
              <Slider.Thumb
                // className={`bottle-thumb is-${bottleVisualState}`}
                className={`bottle-thumb`}
              />
            </Slider.Root>
          </div>
        </div>
      </div>

      <div className='water-data'>
        {/* tally zone */}
        <div className='hydration-tallies'>
          <BottleCounter
            dateKey={todayKey}
            dailyTotalOz={hydration.totalOz}
            setDailyTotalOz={(total) => {
              setHydration((prev) => ({ ...prev, totalOz: total }))
              setCompletedBottles(Math.floor(total / HYDRATION.BOTTLE_SIZE))
            }}
            completed={completedBottles}
          />
        </div>

        {/* metrics */}
        <div className='hydration-metrics'>
          <div className='current-oz'>
            {currentBottleOz} / {HYDRATION.BOTTLE_SIZE} oz
          </div>
          <div className='total-oz'>
            Total: {hydration.totalOz} / {hydration.goal} oz
          </div>
        </div>
      </div>
    </>
  )
}

export { Display as Water }
