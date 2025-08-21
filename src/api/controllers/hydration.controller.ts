import { Request, Response } from 'express'
import { entryService } from '../services/entryService'
import { handleError } from '../../utils/errorHandler'

// PATCH /hydration/:date
export const updateTotalOunces = async (req: Request, res: Response) => {
  const dateKey = req.params.date
  const { totalOz } = req.body

  try {
    // validate input
    if (typeof totalOz !== 'number' || totalOz < 0) {
      return res.status(400).json({ message: 'totalOz must be >= 0.' })
    }

    // use the entryService to update hydration
    const entry = await entryService.updateHydration(dateKey, totalOz)

    res.status(200).json({ hydration: entry.hydration })
  } catch (err) {
    handleError(err, res, 'Error updating hydration total.')
  }
}
