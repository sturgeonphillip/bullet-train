import { debouncePatchTotalOunces } from './debouncer/patchTotalOunces'
import { BottleCounterProps } from '../../types/appTypes'
import { BottleTallyComponent } from './BottleTallyComponent'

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
          <div key={i}>
            <BottleTallyComponent
              onRemove={handleRemoveBottle}
              completed={completedBottles}
            />
          </div>
        ))}
      </div>
    </>
  )
}
