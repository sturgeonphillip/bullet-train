// bridge old API calls to the new entryService
import fs from 'fs/promises'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'

import { Request, Response } from 'express'
import { entryService } from '../services/entryService'
import { getTodayKey } from '../../utils/dateMethods'
import { handleError } from '../../utils/errorHandler'
import { createEntry } from '../../assets/assets'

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

// GET /entry/:date - bridge to new entries endpoint

// POST /entry/:date - bridge to new entries endpoint

// PATCH /entry/:date - bridge to new entries endpoint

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
