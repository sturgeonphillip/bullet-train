import { Request, Response } from 'express'
// import { v4 as uuid } from 'uuid'
import { entryService } from '../services/entryService'
import { handleError } from '../../utils/errorHandler'
import { HYDRATION } from '../../types/enums'

// GET /entries/:date/hydration - specific hydration request
export const getEntryHydration = async (req: Request, res: Response) => {
  const dateKey = req.params.dateKey
  try {
    const entry = await entryService.getEntry(dateKey)

    const hydration = entry?.hydration ?? {
      totalOz: 0,
      goal: HYDRATION.DEFAULT_GOAL,
    }

    res.status(200).json(hydration)
  } catch (err) {
    // TODO: incorpororate into a solution without an existing entry. If no entry, no water data, and vice versa.
    handleError(err, res, 'Error fetching hydration data.')
  }
}

// PATCH /entries/:date/hydration - specific hydration endpoint
export const updateEntryHydration = async (req: Request, res: Response) => {
  console.log('=== updateEntryHydration called ===')
  console.log('req.params:', req.params)
  console.log('req.body:', req.body)

  const dateKey = req.params.date
  const { totalOz } = req.body

  try {
    console.log('dateKey:', dateKey)
    console.log('totalOz:', totalOz, 'type:', typeof totalOz)

    if (typeof totalOz !== 'number' || totalOz < 0) {
      console.log('Validation failed: totalOz must be >= 0')
      return res.status(400).json({ message: 'totalOz must be >= 0' })
    }

    console.log('About to call entryService.updateHydration...')

    const entry = await entryService.updateHydration(dateKey, totalOz)
    console.log('entryService.updateHydration returned:', entry)

    const response = { hydration: entry.hydration }
    console.log('Sending response:', response)
  } catch (err) {
    console.error('=== ERROR in updateEntryHydration ===')
    console.error('Error details:', err)
    console.error(
      'Stack trace:',
      err instanceof Error ? err.stack : 'No stack trace.'
    )
    handleError(err, res, 'Error updating hydration.')
  }
}

// GET /entries/:date/
export const getEntry = async (req: Request, res: Response) => {
  const dateKey = req.params.date

  try {
    const entry = await entryService.getEntry(dateKey)

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' })
    }

    res.status(200).json(entry)
  } catch (err) {
    handleError(err, res, 'Error fetching entry.')
  }
}

// POST entries/:date
export const createEntry = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  const entryData = req.body

  try {
    const entry = await entryService.saveEntry(dateKey, {
      // id: uuid(),
      id: dateKey,
      date: dateKey,
      hydration: { totalOz: 0 },
      notes: 'No notes added.',
      routines: [],
      ...entryData,
    })

    res.status(201).json(entry)
  } catch (err) {
    handleError(err, res, 'Error creating entry.')
  }
}

// PATCH /entries/:date
export const updateEntry = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  const updates = req.body

  try {
    const entry = await entryService.updateEntry(dateKey, updates)

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' })
    }

    res.status(200).json(entry)
  } catch (err) {
    handleError(err, res, 'Error updating entry.')
  }
}

// GET /entries/:date/hydration - specific hydration request
export const getEntryHydration2 = async (req: Request, res: Response) => {
  const dateKey = req.params.date

  try {
    const entry = await entryService.getEntry(dateKey)

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' })
    }

    const hydration = entry.hydration

    res.status(200).json(hydration)
  } catch (err) {
    // TODO: Incorporate into a solution for when there's no entry. If there's no entry, there's no water data, and vice versa.
    handleError(err, res, 'Error fetching hydration data.')
  }
}

// PATCH /entries/:date/hydration - specific hydration endpoint
export const updateEntryHydration2 = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  const { totalOz } = req.body

  try {
    if (typeof totalOz !== 'number' || totalOz < 0) {
      return res.status(400).json({ message: 'totalOz must be >= 0' })
    }

    const entry = await entryService.updateHydration(dateKey, totalOz)
    res.status(200).json(entry.hydration)
  } catch (err) {
    handleError(err, res, 'Error updating hydration.')
  }
}

/**
 * TODO:
 * [ ] DELETE entries method
 * [ ] add routines for new entry when creating one
 * [x] date issue
 * [x] id -> uuid
 * [ ] shape of hydration (include goal & adjust 'totalOunces' to 'totalOz')
 * [ ] fix hydration routes
 */
