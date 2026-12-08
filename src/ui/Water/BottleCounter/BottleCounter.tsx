import type { BottleCounterProps } from '../../../types/appTypes'
import { debouncePatchTotalOz } from '../debouncer/debouncePatchTotalOz'
import { BottleTally } from './BottleTally'

const BottleCounter = ({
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
      debouncePatchTotalOz(dateKey, newTotal)
    }
  }

  return (
    <>
      <div className='tally-container'>
        {Array.from({ length: completedBottles }).map((_, i) => (
          <BottleTally
            key={i}
            onRemove={handleRemoveBottle}
            completed={completedBottles}
          />
        ))}
      </div>
    </>
  )
}

export { BottleCounter }
