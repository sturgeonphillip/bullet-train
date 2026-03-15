import { useRef, useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import type {
  HydrationProps,
  BottleVisualStateProps,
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

  /** --- --- load --- --- */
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

  /* --- --- update visuals (css classes) --- --- */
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

  /** --- --- handlers --- --- */
  // live movements - update visuals
  const handleSliderChange = (newOz: number) => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }

    setCurrentBottleOz(newOz)
  }

  // commits on release - updates totals
  const handleSliderCommit = (newOz: number) => {
    setCurrentBottleOz(newOz)
    setHydration((prev) => {
      const completedBottles = Math.floor(prev.totalOz / HYDRATION.BOTTLE_SIZE)
      const updatedTotal = completedBottles * HYDRATION.BOTTLE_SIZE + newOz

      // optimistic update
      const oldTotalOz = prev.totalOz
      const optimisticHydration = { ...prev, totalOz: updatedTotal }

      debouncePatchTotalOz(todayKey, updatedTotal).catch((err) => {
        console.error('PATCH failed, reverting. ERR:', err)

        // revert both states
        setHydration((prevHydration) => ({
          ...prevHydration,
          totalOz: oldTotalOz,
        }))
        setCurrentBottleOz(oldTotalOz % HYDRATION.BOTTLE_SIZE)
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

  return (
    <>
      <div>WATER</div>
    </>
  )
}

export { Display as Water }
