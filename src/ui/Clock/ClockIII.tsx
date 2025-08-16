import { useState, useEffect } from 'react'
import dayjs from 'dayjs'

const Clock = () => {
  const [time, setTime] = useState(dayjs())
  const [today, setToday] = useState(dayjs())

  useEffect(() => {
    const timer = setTimeout(() => {
      setTime(dayjs())
      setToday(dayjs())
    }, 1000)

    return () => clearTimeout(timer)
  }, [time, today])

  const formattedDate = today.format('dddd D MMMM YYYY')

  return (
    <div className='clock-content'>
      <h1 className='bt-title'>
        <a
          href='http://localhost:3001'
          rel='noopener noreferrer'
        >
          bullet-train
        </a>
      </h1>

      <div className='time-date-container'>
        <div className='time-container'>
          <span className='clock-time'>{time.format('HH:mm:ss')}</span>
        </div>
        <div className='separator'>|</div>
        <div className='date-container'>
          <p className='clock-date'>{formattedDate}</p>
        </div>
      </div>
    </div>
  )
}

export default Clock
