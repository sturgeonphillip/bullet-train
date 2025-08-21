// bridge old API calls to the new entryService
import fs from 'fs/promises'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'

import { Request, Response } from 'express'
import { entryService } from '../services/entryService'
import { getTodayKey } from '../../utils/dateMethods'
import { handleError } from '../../utils/errorHandler'
import { createEntry } from '../../lib/factories'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const ROUTINES_DB = path.join(__dirname, '../../../db/list.json')

// GET /today - get or create today's entry
export const handleToday = async (_req: Request, res: Response) => {
  try {
    const todayKey = getTodayKey()
    let entry = await entryService.getEntry(todayKey)

    if (!entry) {
      const routines = await getMostRecentRoutineList()
      const newEntry = createEntry(routines, todayKey)
      entry = await entryService.saveEntry(todayKey, newEntry)
    }

    res.status(200).json(entry)
  } catch (err) {
    handleError(err, res, 'Error handling request for today entry.')
  }
}

// GET /entries/:date - bridge to new entries endpoint
export const getEntryByDate = async (req: Request, res: Response) => {
  try {
    const dateKey = req.params.date
    const entry = await entryService.getEntry(dateKey)

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' })
    }

    res.status(200).json(entry)
  } catch (err) {
    handleError(err, res, 'Error fetching entry.')
  }
}

// POST /entries/:date - bridge to new entries endpoint
export const createEntryByDate = async (req: Request, res: Response) => {
  try {
    const dateKey = req.params.date
    const entryData = req.body

    const entry = await entryService.saveEntry(dateKey, {
      id: dateKey,
      date: dateKey,
      ...entryData,
    })

    res.status(201).json(entry)
  } catch (err) {
    handleError(err, res, 'Error creating entry.')
  }
}

// PATCH /entries/:date - bridge to new entries endpoint
export const updateEntryByDate = async (req: Request, res: Response) => {
  try {
    const dateKey = req.params.date
    const updates = req.body

    const entry = await entryService.updateEntry(dateKey, updates)

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found.' })
    }

    res.status(200).json(entry)
  } catch (err) {
    handleError(err, res, 'Error updating entry.')
  }
}

// GET /list - get all routine lists
export const getRoutineLists = async (_req: Request, res: Response) => {
  try {
    const data = await fs.readFile(ROUTINES_DB, 'utf-8')

    const lists = JSON.parse(data) || {}

    res.status(200).json(lists)
  } catch (err) {
    res.status(200).json({})
  }
}

async function getMostRecentRoutineList(): Promise<string[]> {
  try {
    const data = await fs.readFile(ROUTINES_DB, 'utf-8')
    const lists = JSON.parse(data) || {}

    const dates = Object.keys(lists).sort() // sort dates
    const mostRecentDate = dates[dates.length - 1]
    return mostRecentDate ? lists[mostRecentDate] : []
  } catch (err) {
    console.error('Error reading routine lists:', err)
    return []
  }
}
