import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
import { BottleCounterProps } from '../../types/appTypes'
/** get a minus icon */
import { BottleTally } from './BottleTally'

export const BottleCounter = ({
  dateKey,
  dailyTotalOz,
  setDailyTotalOz,
  bottleSize = 32,
  completed,
}: BottleCounterProps) => {
  const completedBottles = completed ?? []

  const handleRemoveBottle = () => {
    if (dailyTotalOz >= bottleSize) {
      const newTotal = dailyTotalOz - bottleSize

      setDailyTotalOz(newTotal)
      debouncePatchTotalOunces(dateKey, newTotal)
    }
  }
  return (
    <>
      <div className='tally-container'>
        {Array.from({ length: completedBottles }).map((_, i) => (
          <span
            key={i}
            className='bottle-tally-icon'
          >
            <BottleTally
              size={50}
              className='tally-icon'
            />
          </span>
        ))}
      </div>
      <div className='delete-container'>
        {completed > 0 && (
          <button
            onClick={handleRemoveBottle}
            className='delete-tally-button'
            title='remove one bottle'
          >
            X
          </button>
        )}
      </div>
    </>
  )
}
