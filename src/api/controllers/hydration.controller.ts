import { Request, Response } from 'express'
import { entryService } from '../../services/entryService'
import { handleError } from '../../utils/errorHandler'

// PATCH /hydration/:date
export const updateTotalOunces = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  const { totalOz } = req.body // note: frontend sends 'totalOunces', not 'totalOz'

  try {
    // validate input
    if (typeof totalOz !== 'number' || totalOz < 0) {
      return res.status(400).json({ message: 'totalOz must be >= 0.' })
    }

    // use the entryService to update hydration
    const entry = await entryService.updateEntryHydration(dateKey, totalOz)

    res.status(200).json(entry.hydration)
  } catch (err) {
    handleError(err, res, 'Error updating hydration total.')
  }
}

// import { Request, Response } from 'express'
// import { EntriesArchiveProps, HydrationProps } from '../../types/appTypes'
// import { handleError } from '../../utils/errorHandler'

// // PATCH /hydration/:date
// export const updateTotalOunces = async (req: Request, res: Response) => {
//   const dateKey = req.params.date
//   const { totalOz } = req.body

//   try {
//     // check valid log date
//     if (typeof totalOz !== 'number' || totalOz < 0) {
//       return res.status(400).json({ message: 'totalOz must be >= 0' })
//     }

//     const db: EntriesArchiveProps = (await entryDataService.getEntries()) ?? {}

//     if (!db[dateKey]) {
//       db[dateKey] = {
//         id: dateKey,
//         date: dateKey,
//         hydration: { totalOz },
//         notes: 'No notes added.',
//         routines: [],
//       }
//     } else {
//       db[dateKey].hydration = {
//         ...(db[dateKey].hydration ?? {}),
//         totalOz,
//       }
//     }

//     await entryDataService.saveEntries(db)

//     res.status(200).json(db[dateKey].hydration)
//   } catch (err) {
//     handleError(err, res, 'Error updating hydration total.')
//   }
// }

// // get /hydration/:date
// export const getHydrationByDate = async (req: Request, res: Response) => {
//   const dateKey = req.params.date

//   try {
//     isValidLogDate(dateKey)

//     const db: HydrationProps = (await waterDataService.getWaterData()) ?? {}
//     const day: HydrationProps | undefined = db[dateKey]

//     res.status(200).json({
//       dateKey,
//       totalOunces: day ? day.totalOunces : 0,
//     })
//   } catch (err) {
//     handleError(err, res, 'Error retrieving hydration data.')
//   }
// }

// // post /hydration/:date (creates with 0 oz if not present)
// export const createHydrationDay = async (req: Request, res: Response) => {
//   const dateKey = req.params.date

//   try {
//     isValidLogDate(dateKey)

//     const db: HydrationDbProps = (await waterDataService.getWaterData()) ?? {}

//     if (db[dateKey]) {
//       return res.status(409).json({ message: 'Log already exists.' })
//     }

//     db[dateKey] = { totalOunces: 0 }
//     await waterDataService.saveWaterData(db)
//     res.status(201).json(db[dateKey])
//   } catch (err) {
//     handleError(err, res, 'Error creating hydration day.')
//   }
// }

// // patch /hydration/:date (update totalOunces)
// export const updateTotalOunces = async (req: Request, res: Response) => {
//   const dateKey = req.params.date
//   const { totalOunces } = req.body

//   try {
//     isValidLogDate(dateKey)
//     if (typeof totalOunces !== 'number' || totalOunces < 0) {
//       return res.status(400).json({ message: 'totalOunces must be >= 0.' })
//     }

//     const db: HydrationDbProps = (await waterDataService.getWaterData()) ?? {}
//     db[dateKey] = { totalOunces }
//     await waterDataService.saveWaterData(db)

//     res.status(200).json(db[dateKey])
//   } catch (err) {
//     handleError(err, res, 'Error updating hyration total.')
//   }
// }

// // delete /hydration/:date (optional cleanup endpoint)
// export const deleteHydrationDay = async (req: Request, res: Response) => {
//   const dateKey = req.params.date

//   try {
//     isValidLogDate(dateKey)

//     const db: HydrationDbProps = (await waterDataService.getWaterData()) ?? {}
//     if (!db[dateKey]) {
//       return res.status(404).json({ message: 'Log not found.' })
//     }

//     delete db[dateKey]
//     await waterDataService.saveWaterData(db)

//     res.status(204).send()
//   } catch (err) {
//     handleError(err, res, 'Error deleting hydration day.')
//   }
// }
