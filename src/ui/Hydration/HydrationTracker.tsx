// src/ui/Hydration/HydrationTracker.tsx
import { useState, useEffect } from 'react'
import * as Slider from '@radix-ui/react-slider'
import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
import { getTodayKey } from '../../utils/dateMethods'
import { HydrationProps } from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'

export const HydrationTracker = () => {
  const [hydration, setHydration] = useState<HydrationProps>({
    totalOz: 0,
    goal: HYDRATION.DEFAULT_GOAL,
  })

  const todayKey = getTodayKey()

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(`http://localhost:3001/entries/${todayKey}`)

        if (!res.ok) return

        const data = await res.json()
        setHydration(
          data.hydration ?? {
            totalOz: 0,
            goal: HYDRATION.DEFAULT_GOAL,
          }
        )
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
            className={`bottle-overflow-div ${currentBottleOz < 32 ? 'empty' : 'full'}`}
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
              place icon here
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

// import { useState, useEffect } from 'react'
// import { v4 as uuid } from 'uuid'
// import { HydrationBottle } from './HydrationBottle'
// import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
// import { getTodayKey } from '../../utils/dateUtils'

// export interface BottleStateProps {
//   id: string
//   ounces: number
//   capacity: number
//   complete: boolean
// }

// const createBottle = (): BottleStateProps => {
//   return {
//     id: uuid(),
//     ounces: 0,
//     capacity: 32,
//     complete: false,
//   }
// }

// // TODO: fix to replace with import, centralize utils(?)
// const todayKey = getTodayKey() // uses PDT-local time

// function fillBottlesSequentially(
//   total: number,
//   bottleCount = 4,
//   capacity = 32
// ): BottleStateProps[] {
//   const bottles: BottleStateProps[] = []
//   let remaining = total

//   for (let i = 0; i < bottleCount; i++) {
//     const fill = Math.min(remaining, capacity)
//     bottles.push({
//       id: uuid(),
//       ounces: fill,
//       capacity,
//       complete: fill === capacity,
//     })

//     remaining -= fill
//   }

//   return bottles
// }

// export const HydrationTracker = () => {
//   const [bottles, setBottles] = useState<BottleStateProps[]>(
//     Array.from({ length: 4 }, createBottle)
//   )

//   useEffect(() => {
//     const loadHydrationData = async () => {
//       try {
//         const res = await fetch(`http://localhost:3001/hydration/${todayKey}`)

//         if (!res.ok) return

//         const data = await res.json()
//         const splitBottles = fillBottlesSequentially(data.totalOunces, 4)

//         setBottles(splitBottles)
//       } catch (err) {
//         console.error('Failed to load hydration data:', err)
//       }
//     }

//     loadHydrationData()
//   }, [])

//   const updateBottle = (index: number, newOunces: number) => {
//     setBottles((prev) => {
//       const updated = [...prev]

//       updated[index] = {
//         ...updated[index],
//         ounces: newOunces,
//         complete: newOunces === updated[index].capacity,
//       }

//       const newTotal = updated.reduce((sum, b) => sum + b.ounces, 0)

//       debouncePatchTotalOunces(todayKey, newTotal)

//       return updated
//     })
//   }

//   const totalOunces = bottles.reduce((sum, b) => sum + b.ounces, 0)

//   return (
//     <div className='hydration-tracker'>
//       {bottles.map((bottle, i) => (
//         <HydrationBottle
//           key={bottle.id}
//           index={i}
//           ounces={bottle.ounces}
//           onChange={(v: number) => updateBottle(i, v)}
//         />
//       ))}
//       <p className='hydration-total'>Total: {totalOunces} oz</p>
//     </div>
//   )
// }
