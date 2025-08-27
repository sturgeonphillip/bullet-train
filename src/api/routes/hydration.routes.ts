import { Router } from 'express'
import { updateTotalOunces } from '../controllers/hydration.controller'

const router = Router()

// PATCH /entries/:date/hydration
router.patch('/entries/:date', updateTotalOunces)

export default router
