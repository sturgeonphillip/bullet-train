import { useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
import { getTodayKey } from '../../utils/dateMethods'
import { HydrationProps } from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'
import { BottleTally } from './BottleTally'

export const HydrationTracker = () => {
  const todayKey = getTodayKey()

  const [hydration, setHydration] = useState<HydrationProps>({
    totalOz: 0,
    goal: HYDRATION.DEFAULT_GOAL,
  })

  // current bottle slider
  const [currentBottleOz, setCurrentBottleOz] = useState(0)

  // load hydration for today
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(
          `http://localhost:3001/entries/${todayKey}/hydration`
        )

        if (!res.ok) {
          console.log('Failed to fetch hydration data:', res.status)
          setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
        } else {
          const data = await res.json()
          setHydration(data ?? { totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
        }
      } catch (err) {
        console.error('Failed to load hydration data:', err)
        setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
      }
    }

    loadData()
  }, [todayKey])

  // const handleSliderChange = (newOz: number) => {
  //   setCurrentBottleOz(newOz)

  //   setHydration((prev) => {
  //     const completedBottles = Math.floor(prev.totalOz / HYDRATION.BOTTLE_SIZE)
  //     const newTotal = completedBottles * HYDRATION.BOTTLE_SIZE + newOz

  //     debouncePatchTotalOunces(todayKey, newTotal)

  //     return { ...prev, totalOz: newTotal }
  //   })
  // }

  const handleSliderChange = (newOz: number) => {
    setCurrentBottleOz(newOz)

    setHydration((prev) => {
      const totalBefore = prev.totalOz
      const completedBottles = Math.floor(totalBefore / HYDRATION.BOTTLE_SIZE)

      // calculate new total with this slider input
      let newTotal = completedBottles * HYDRATION.BOTTLE_SIZE + newOz

      // if user exceeds bottle size, cap it at the next bottle boundary
      if (newTotal > (completedBottles + 1) * HYDRATION.BOTTLE_SIZE) {
        newTotal = (completedBottles + 1) * HYDRATION.BOTTLE_SIZE
      }

      debouncePatchTotalOunces(todayKey, newTotal)
      return { ...prev, totalOz: newTotal }
    })
  }

  // reset slider of current bottle total
  useEffect(() => {
    if (
      hydration.totalOz !== 0 &&
      hydration.totalOz % HYDRATION.BOTTLE_SIZE === 0
    ) {
      setCurrentBottleOz(0)
    }
  }, [hydration.totalOz])

  const completedBottles = Math.floor(hydration.totalOz / HYDRATION.BOTTLE_SIZE)

  const colorClass = 'blue'

  return (
    <div className='hydration-tracker'>
      <div className={`bottle-container-div ${colorClass}`}>
        {/* interactive bottle */}
        <div className={`bottle-cap-div`}></div>
        <div
          className={`bottle-overflow-div ${currentBottleOz < HYDRATION.BOTTLE_SIZE ? 'empty' : 'full'}`}
        ></div>
        <Slider.Root
          className='bottle-slider-root'
          orientation='vertical'
          step={2}
          value={[currentBottleOz]}
          min={0}
          max={HYDRATION.BOTTLE_SIZE}
          onValueChange={(val) => handleSliderChange(val[0])}
        >
          <Slider.Track
            id='track'
            className='bottle-slider-track'
          >
            <Slider.Range
              className={`bottle-slider-range ${currentBottleOz < 32 ? 'empty' : 'full'}`}
            />
          </Slider.Track>
          <Slider.Thumb
            className={`${currentBottleOz === 0 ? 'bottle-thumb-empty' : currentBottleOz === 32 ? 'bottle-thumb-full' : 'bottle-thumb-div'}`}
          />
        </Slider.Root>

        <div className='hydration-tally'>
          {Array.from({ length: completedBottles }).map((_, i) => (
            <span
              key={i}
              className='bottle-tally-icon'
            >
              {/* // <img
            //   key={i}
            //   className='bottle-tally-icon'
            //   src={CeruleanBottle}
            //   alt='bottle'
            // /> */}
              {/* <CeruleanBottle /> */}
              {/* <img
                className='bottle-tally-icon'
                src={CeruleanBottle}
                alt='bottle'
              /> */}
              <BottleTally
                size={50}
                className='tally-icon'
              />
            </span>
          ))}
        </div>

        <div className='current-oz'>
          {currentBottleOz} / {HYDRATION.BOTTLE_SIZE} oz
        </div>
      </div>

      <div className='total-oz'>
        Total: {hydration.totalOz} / {hydration.goal} oz
      </div>
    </div>
  )
}

/**
 * FLOW:
 * user moves the slider -> currentBottleOz updates -> totalOz updates
 *
 *  When totalOz hits a multiple of BOTTLE_SIZE the use effect triggers -> slider reset to 0 automatically
 *
 */
