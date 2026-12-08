import { Router } from 'express'
import {
  handleToday,
  getEntryByDate,
  createEntryByDate,
  updateEntryByDate,
  getRoutineLists,
} from '../controllers/bridge.controller'

const router = Router()

// today endpoint
router.get('/today', handleToday)

// entry endpoints (bridging /entries/* to new system)
router.get('/entries/:date', getEntryByDate)
router.post('/entries/:date', createEntryByDate)
router.patch('/entries/:date', updateEntryByDate)

// routine list endpoint
router.get('/list', getRoutineLists)

export default router
