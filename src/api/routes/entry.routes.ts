import { Router } from 'express'
import {
  getEntry,
  createEntry,
  updateEntry,
  updateEntryHydration,
} from '../controllers/entry.controller'

const router = Router()

// GET /entries/:date - get a specific entry
router.get('/:date', getEntry)

// POST /entries/:date - create a new entry
router.post('/:date', createEntry)

// PATCH /entries/:date - update an entry
router.patch('/:date', updateEntry)

// PATCH /entries/:date/hydration - update hydration only
router.patch('/:date/hydration', updateEntryHydration)

export default router
