import { Router } from 'express'

import * as entryController from '../controllers/entryControllers/index'

const router = Router()

router.get('/', entryController.getEntries)

router.get('/:date', entryController.getEntry)

router.post('/:date', entryController.createEntryByDate)

router.patch('/:date', entryController.updateEntry)

router.delete('/:date', entryController.destroyEntry)

/** not needed, sort of redundant with the benefits of updating state via hooks on the client */

export default router
