import { useState, useEffect } from 'react'
import dayjs from 'dayjs'

export const Clock = () => {
  const [now, setNow] = useState(dayjs())

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>

    const updateClock = () => {
      const current = dayjs()

      setNow(current)

      const msUntilNextSec = 1000 - current.millisecond()
      timer = setTimeout(updateClock, msUntilNextSec)
    }

    updateClock()

    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <div className='clock-container'>
        <div className='time-date-container'>
          <div className='time-container'>
            <span className='clock-time'>{now.format('HH:mm:ss')}</span>
            <span className='separator'> | </span>
            <span className='clock-date'>{now.format('dddd MMMM D YYYY')}</span>
          </div>
        </div>
      </div>
    </>
  )
}
