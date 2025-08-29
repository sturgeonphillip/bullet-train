import { Request, Response } from 'express'
// import { v4 as uuid } from 'uuid'
import { entryService } from '../services/entryService'
import { handleError } from '../../utils/errorHandler'
import { HYDRATION } from '../../types/enums'

// GET /entries/:date/hydration - specific hydration request
export const getEntryHydration = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  try {
    const entry = await entryService.getEntry(dateKey)

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' })
    }

    const hydration = entry?.hydration ?? {
      totalOz: 0,
      goal: HYDRATION.DEFAULT_GOAL,
    }

    res.status(200).json(hydration)
  } catch (err) {
    // TODO: incorpororate into a solution without an existing entry.
    // If no entry, no water data (and vice versa).
    handleError(err, res, 'Error fetching hydration data.')
  }
}

export const updateEntryHydration = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  const { totalOz } = req.body

  try {
    if (typeof totalOz !== 'number' || totalOz < 0) {
      return res.status(400).json({ message: 'totalOz must be >= 0' })
    }

    const entry = await entryService.updateHydration(dateKey, totalOz)

    const response = { hydration: entry.hydration }

    res.status(200).json(response)
  } catch (err) {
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

/**
 * TODO:
 * [ ] DELETE entries method
 * [ ] add routines for new entry when creating one
 * [x] date issue
 * [x] id -> uuid
 * [ ] shape of hydration (include goal & adjust 'totalOunces' to 'totalOz')
 * [ ] fix hydration routes
 */
