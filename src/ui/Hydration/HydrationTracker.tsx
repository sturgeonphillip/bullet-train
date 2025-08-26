// src/ui/Hydration/HydrationTracker.tsx
import { useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
import { getTodayKey } from '../../utils/dateMethods'
import { HydrationProps } from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'
import CeruleanBottle from '../../assets/cerulean-nalgene-sketch.svg'

export const HydrationTracker = () => {
  const [hydration, setHydration] = useState<HydrationProps>({
    totalOz: 0,
    goal: HYDRATION.DEFAULT_GOAL,
  })

  const todayKey = getTodayKey()

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(
          `http://localhost:3001/entries/${todayKey}/hydration`
        )

        if (!res.ok) {
          console.log('Failed to fetch hydration data, status:', res.status)
        } else {
          const data = await res.json()
          console.log('HYDRO DATA!', data)

          if (data.hydration) {
            setHydration({
              totalOz: data.hydration.totalOz || 0,
              goal: data.hydration.goal || HYDRATION.DEFAULT_GOAL,
            })
          }
        }
      } catch (err) {
        console.error('Failed to load hydration data:', err)
      }
    }

    loadData()
  }, [todayKey])

  const updateOunces = (newCurrentBottleOz: number) => {
    setHydration((prev) => {
      const completed = Math.floor(prev.totalOz / HYDRATION.BOTTLE_SIZE)
      const newTotal = completed * HYDRATION.BOTTLE_SIZE + newCurrentBottleOz

      debouncePatchTotalOunces(todayKey, newTotal)
      return { ...prev, totalOz: newTotal }
    })
  }

  const completedBottles = Math.floor(hydration.totalOz / HYDRATION.BOTTLE_SIZE)
  const currentBottleOz = hydration.totalOz % HYDRATION.BOTTLE_SIZE

  const colorClass = 'blue'
  return (
    <>
      <div className='hydration-tracker'>
        {/* <div className='bottle-container-div'> */}
        <div className={`bottle-container-div ${colorClass}`}>
          {/* one interactive bottle */}
          <div className={`bottle-cap-div`}></div>
          <div
            className={`bottle-overflow-div ${currentBottleOz < HYDRATION.BOTTLE_SIZE ? 'empty' : 'full'}`}
          ></div>

          <Slider.Root
            className='bottle-slider-root'
            orientation='vertical'
            step={2}
            min={0}
            max={HYDRATION.BOTTLE_SIZE}
            value={[currentBottleOz]}
            onValueChange={(v) => updateOunces(v[0])}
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
          <p className='ounces-p'>{currentBottleOz} oz</p>
        </div>

        {/* tally of completed bottles */}
        <div className='hydration-tally'>
          {Array.from({ length: completedBottles }).map((_, i) => (
            <span
              key={i}
              className='bottle-tally-icon'
            >
              <p>bottle!</p>
              {/* place icon here */}
              <CeruleanBottle />
            </span>
          ))}
        </div>

        {/* total + goal */}
        <p className='hydration-total'>
          {hydration.totalOz} / {hydration.goal} oz
        </p>
      </div>
    </>
  )
}
