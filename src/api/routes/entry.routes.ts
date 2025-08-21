import { Router } from 'express'
import {
  getEntry,
  getEntryHydration,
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

// GET /entries/:date/hydration - get hydration for specific entry
router.get('/:date/hydration', getEntryHydration)

// PATCH /entries/:date/hydration - update hydration only
router.patch('/:date/hydration', updateEntryHydration)

export default router
