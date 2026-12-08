// /* *** types and utils *** */
// // date key for a fixed timezone (e.g. to keep 'today' stable)
// function getTodayKey(tz = DEFAULT_TZ): string {
//   return dayjs().tz(tz).format('YYYY-MM-DD')
// }
// export interface HydrationProps {
//   goal?: number
//   totalOz: number
// }
// export const HYDRATION = {
//   BOTTLE_SIZE: 32,
//   DEFAULT_GOAL: 128,
// } as const
// export interface BottleCounterProps {
//   dateKey: string
//   dailyTotalOz: number
//   setDailyTotalOz: (oz: number) => void
//   bottleSize?: number
//   completed: number
// }
// export interface BottleTallyProps
//   extends React.ImgHTMLAttributes<HTMLImageElement> {
//   size?: number | string
//   onRemove: () => void
//   completed: number
// }

// /* *** ./Hydration/HydrationTracker *** */

// import { useRef, useState, useEffect } from 'react'
// import * as Slider from '@radix-ui/react-slider'
// import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
// import { getTodayKey } from '../../utils/dateMethods'
// import { HydrationProps } from '../../types/appTypes'
// import { HYDRATION } from '../../types/enums'
// import { BottleCounter } from './BottleCounter'

// export const HydrationTracker = () => {
//   const todayKey = getTodayKey()

//   const [hydration, setHydration] = useState<HydrationProps>({
//     totalOz: 0,
//     goal: HYDRATION.DEFAULT_GOAL,
//   })

//   // current bottle slider
//   const [currentBottleOz, setCurrentBottleOz] = useState(0)

//   const resetTimeoutRef = useRef<number | null>(null)

//   // load hydration for today
//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         const res = await fetch(
//           `http://localhost:3001/entries/${todayKey}/hydration`
//         )

//         if (!res.ok) {
//           console.log('Failed to fetch hydration data:', res.status)
//           setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
//           setCurrentBottleOz(0)
//         } else {
//           const data = await res.json()

//           setHydration(data ?? { totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })

//           if (data?.totalOz) {
//             setCurrentBottleOz(data.totalOz % HYDRATION.BOTTLE_SIZE)
//           }
//         }
//       } catch (err) {
//         console.error('Failed to load hydration data:', err)
//         setHydration({ totalOz: 0, goal: HYDRATION.DEFAULT_GOAL })
//       }
//     }

//     loadData()
//   }, [todayKey])

//   // live movement: just update
//   const handleSliderChange = (newOz: number) => {
//     if (resetTimeoutRef.current) {
//       clearTimeout(resetTimeoutRef.current)
//       resetTimeoutRef.current = null
//     }

//     setCurrentBottleOz(newOz)
//   }

//   // commit on release: update totals
//   const handleSliderCommit = (newOz: number) => {
//     setCurrentBottleOz(newOz)

//     setHydration((prev) => {
//       const completedBottles = Math.floor(prev.totalOz / HYDRATION.BOTTLE_SIZE)
//       const newTotal = completedBottles * HYDRATION.BOTTLE_SIZE + newOz

//       if (newOz >= HYDRATION.BOTTLE_SIZE) {
//         // if full, briefly delay reset, allowing slider to be visually at max
//         setTimeout(() => {
//           setCurrentBottleOz(0)
//         }, 200)
//       }

//       /** optimistic update */
//       const oldTotal = prev.totalOz
//       const optimisticHydration = { ...prev, totalOz: newTotal }

//       debouncePatchTotalOunces(todayKey, newTotal).catch((err) => {
//         console.error('PATCH failed, reverting:', err)

//         // revert both states
//         setHydration((prevHydration) => ({
//           ...prevHydration,
//           totalOz: oldTotal,
//         }))
//         setCurrentBottleOz(oldTotal % HYDRATION.BOTTLE_SIZE)
//       })

//       return optimisticHydration
//     })
//   }

//   // cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (resetTimeoutRef.current) {
//         clearTimeout(resetTimeoutRef.current)
//       }
//     }
//   }, [])

//   const completedBottles = Math.floor(hydration.totalOz / HYDRATION.BOTTLE_SIZE)

//   const colorClass = 'blue'

//   return (
//     <div className='hydration-tracker'>
//       <div className={`bottle-container-div ${colorClass}`}>
//         {/* interactive bottle */}
//         <div className={`bottle-cap-div`}></div>
//         <div
//           className={`bottle-overflow-div ${currentBottleOz < HYDRATION.BOTTLE_SIZE ? 'empty' : 'full'}`}
//         ></div>
//         <Slider.Root
//           className='bottle-slider-root'
//           orientation='vertical'
//           step={2}
//           value={[currentBottleOz]}
//           min={0}
//           max={HYDRATION.BOTTLE_SIZE}
//           onValueChange={([val]) => handleSliderChange(val)}
//           onValueCommit={([val]) => handleSliderCommit(val)}
//         >
//           <Slider.Track
//             id='track'
//             className='bottle-slider-track'
//           >
//             <Slider.Range
//               className={`bottle-slider-range ${currentBottleOz < 32 ? 'empty' : 'full'}`}
//             />
//           </Slider.Track>
//           <Slider.Thumb
//             className={`${currentBottleOz === 0 ? 'bottle-thumb-empty' : currentBottleOz === 32 ? 'bottle-thumb-full' : 'bottle-thumb-div'}`}
//           />
//         </Slider.Root>
//       </div>

//       <div className='hydration-tally'>
//         <BottleCounter
//           dateKey={todayKey}
//           dailyTotalOz={hydration.totalOz}
//           setDailyTotalOz={(total) =>
//             setHydration((prev) => ({ ...prev, totalOz: total }))
//           }
//           completed={completedBottles}
//         />
//       </div>

//       <div className='current-oz'>
//         {currentBottleOz} / {HYDRATION.BOTTLE_SIZE} oz
//       </div>

//       <div className='total-oz'>
//         Total: {hydration.totalOz} / {hydration.goal} oz
//       </div>
//     </div>
//   )
// }

// /* ./Hydration/debouncer/patchTotalOunces.ts *** */
// import { debounceAsync } from './debounceAsync'

// const patchTotalOunces = async (dateKey: string, total: number) => {
//   try {
//     const res = await fetch(
//       `http://localhost:3001/entries/${dateKey}/hydration`,
//       {
//         method: 'PATCH',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ totalOz: total }),
//       }
//     )

//     if (!res.ok) {
//       console.error('Failed to patch hydration:', res.status, res.statusText)
//     }
//   } catch (err) {
//     console.error('Error patching hydration:', err)
//   }
// }

// export const debouncePatchTotalOunces = debounceAsync(patchTotalOunces, 500)

// /* *** debouncer/debounceAsync *** */
// export function debounceAsync<Args extends unknown[], R>(
//   fn: (...args: Args) => Promise<R>,
//   delay = 0
// ): (...args: Args) => Promise<R> {
//   let timeout: ReturnType<typeof setTimeout> | undefined

//   return (...args: Args): Promise<R> => {
//     return new Promise<R>((resolve, reject) => {
//       if (timeout !== undefined) clearTimeout(timeout)
//       timeout = setTimeout(() => {
//         fn(...args)
//           .then(resolve)
//           .catch(reject)
//       }, delay)
//     })
//   }
// }

// /* *** ./Hydration/BottleCounter *** */
// import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
// import { BottleCounterProps } from '../../types/appTypes'
// import { BottleTallyComponent } from './BottleTallyComponent'

// export const BottleCounter = ({
//   dateKey,
//   dailyTotalOz,
//   setDailyTotalOz,
//   bottleSize = 32,
//   completed,
// }: BottleCounterProps) => {
//   const completedBottles = completed ?? []

//   const handleRemoveBottle = () => {
//     if (dailyTotalOz >= bottleSize) {
//       const newTotal = dailyTotalOz - bottleSize
//       setDailyTotalOz(newTotal)
//       debouncePatchTotalOunces(dateKey, newTotal)
//     }
//   }

//   return (
//     <>
//       <div className='tally-container'>
//         {Array.from({ length: completedBottles }).map((_, i) => (
//           <div key={i}>
//             <BottleTallyComponent
//               onRemove={handleRemoveBottle}
//               completed={completedBottles}
//             />
//           </div>
//         ))}
//       </div>
//     </>
//   )
// }

// /* *** BottleTallyComponent *** */
// import bottleTallySrc from '../../assets/cerulean-nalgene-sketch.svg'
// import { BottleTallyProps } from '../../types/appTypes'

// const BottleTallyComponent = ({
//   size = 40,
//   onRemove,
//   completed,
// }: BottleTallyProps) => {
//   return (
//     <>
//       <div>
//         <div className='delete-container'>
//           {completed > 0 && (
//             <button
//               onClick={onRemove}
//               className='delete-tally-button'
//               title='remove one bottle'
//             >
//               X
//             </button>
//           )}

//           <img
//             src={bottleTallySrc}
//             alt='Bottle Tally'
//             style={{
//               width: size,
//               height: size,
//               background: 'transparent',
//             }}
//           />
//         </div>
//       </div>
//     </>
//   )
// }

// export { BottleTallyComponent }

// /* *** types, utils *** */
// export interface EntriesArchiveProps {
//   [date: string]: EntryProps
// }
// export interface EntryProps {
//   id: string
//   date: string
//   hydration?: HydrationProps
//   notes?: string | NoteProps
//   routines: RoutineProps[] // | any[](?)
// }
// and you already saw HYDRATION enum and HydrationProps

// /* *** api/controllers/hydration.controller.ts *** */
// import { Request, Response } from 'express'
// import { entryService } from '../services/entryService'
// import { handleError } from '../../utils/errorHandler'

// export const updateTotalOunces = async (req: Request, res: Response) => {
//   const dateKey = req.params.date
//   const { totalOz } = req.body

//   try {
//     // validate input
//     if (typeof totalOz !== 'number' || totalOz < 0) {
//       return res.status(400).json({ message: 'totalOz must be >= 0.' })
//     }

//     // use the entryService to update hydration
//     const entry = await entryService.updateHydration(dateKey, totalOz)

//     res.status(200).json({ hydration: entry.hydration })
//   } catch (err) {
//     handleError(err, res, 'Error updating hydration total.')
//   }
// }

// /* *** api/services/entryService *** */
// import fs from 'fs/promises'
// import path, { dirname } from 'path'
// import { fileURLToPath } from 'url'
// // import { v4 as uuid } from 'uuid'
// import { EntriesArchiveProps, EntryProps } from '../../types/appTypes'
// import { HYDRATION } from '../../types/enums'

// const __filename = fileURLToPath(import.meta.url)
// const __dirname = dirname(__filename)

// const DB_PATH = path.join(__dirname, '../../../db/entries.json')

// class EntryService {
//   private async ensureDbExists(): Promise<void> {
//     try {
//       await fs.access(DB_PATH)
//     } catch {
//       console.log('Creating DB file at:', DB_PATH)

//       // ensure directory exists
//       await fs.mkdir(path.join(__dirname, DB_PATH), { recursive: true })
//       await fs.writeFile(DB_PATH, '{}', 'utf-8')

//       await fs.writeFile(DB_PATH, '{}', 'utf-8')
//     }
//   }

//   async getEntries(): Promise<EntriesArchiveProps> {
//     try {
//       await this.ensureDbExists()
//       const data = await fs.readFile(DB_PATH, 'utf-8')
//       return JSON.parse(data) || {}
//     } catch (err) {
//       console.error(`Error reading entries:`, err)
//       return {}
//     }
//   }

//   async getEntry(dateKey: string): Promise<EntryProps | null> {
//     const entries = await this.getEntries()
//     return entries[dateKey] || null
//   }

//   async saveEntries(entries: EntriesArchiveProps): Promise<void> {
//     try {
//       console.log('saveEntries: Saving to:', DB_PATH)
//       console.log('saveEntries: Data to save:', entries)
//       await this.ensureDbExists()

//       await fs.writeFile(DB_PATH, JSON.stringify(entries, null, 2), 'utf-8')
//       console.log('saveEntries: Successfully saved.')
//       await fs.writeFile(DB_PATH, JSON.stringify(entries, null, 2), 'utf-8')
//     } catch (err) {
//       console.error('Error saving entries:', err)
//       throw err
//     }
//   }

//   async saveEntry(dateKey: string, entry: EntryProps): Promise<EntryProps> {
//     const entries = await this.getEntries()
//     entries[dateKey] = entry
//     await this.saveEntries(entries)

//     return entry
//   }

//   async updateEntry(
//     dateKey: string,
//     updates: Partial<EntryProps>
//   ): Promise<EntryProps | null> {
//     const entries = await this.getEntries()

//     if (!entries[dateKey]) {
//       // create a new entry if it doesn't exist
//       entries[dateKey] = {
//         // id: uuid(),
//         id: dateKey,
//         date: dateKey,
//         hydration: { totalOz: 0 },
//         notes: 'No notes added.',
//         routines: [],
//         ...updates,
//       }
//     } else {
//       // update existing entry
//       entries[dateKey] = {
//         ...entries[dateKey],
//         ...updates,
//       }
//     }

//     await this.saveEntries(entries)
//     return entries[dateKey]
//   }

//   async updateHydration(dateKey: string, totalOz: number): Promise<EntryProps> {
//     console.log('=== updateHydration called ===')
//     console.log('dateKey:', dateKey)
//     console.log('totalOz:', totalOz)

//     try {
//       const entries = await this.getEntries()
//       console.log('Current entries:', entries)

//       if (!entries[dateKey]) {
//         console.log('Creating new entry for dateKey:', dateKey)

//         entries[dateKey] = {
//           id: dateKey,
//           date: dateKey,
//           hydration: { totalOz, goal: HYDRATION.DEFAULT_GOAL },
//           notes: 'No notes added.',
//           routines: [],
//         }
//       } else {
//         console.log('Updating existing entry for dateKey:', dateKey)
//         console.log('Existing entry: ', entries[dateKey])

//         entries[dateKey].hydration = {
//           ...(entries[dateKey].hydration || {}),
//           totalOz,
//           goal: HYDRATION.DEFAULT_GOAL,
//         }
//       }

//       console.log('Updated entry:', entries[dateKey])
//       await this.saveEntries(entries)

//       console.log('updateHydration: Successfully updated and saved.')

//       return entries[dateKey]
//     } catch (err) {
//       console.error('=== ERROR in updateHydration ===')
//       console.error('Error details:', err)
//       throw err
//     }
//   }
// }

// // export singleton instance
// export const entryService = new EntryService()

// /* *** api/routes/hydration.routes.ts *** */
// import { Router } from 'express'
// import { updateTotalOunces } from '../controllers/hydration.controller'

// const router = Router()

// // PATCH /entries/:date/hydration
// router.patch('/entries/:date', updateTotalOunces)

// export default router
