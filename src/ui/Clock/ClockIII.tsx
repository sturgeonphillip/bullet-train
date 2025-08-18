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

  // const formattedDay = today.format('dddd')
  const formattedDate = today.format('dddd D MMMM YYYY')

  return (
    <div className='clock-content'>
      {/* <div className='bt-title'>
        <a
          href='http://localhost:3001'
          rel='noopener noreferrer'
        >
          bullet-train
        </a>
      </div> */}
      <div className='bt-separate'>
        <a
          href='http://localhost:3001'
          rel='noopener noreferrer'
        >
          <span className='bullet-title'>bullet </span>

          {/* <span className='train-title'>t</span> */}
          {/* <span className='bullet-title'>t</span> */}
          <span className='train-title'>train</span>
        </a>
      </div>

      <div className='time-date-container'>
        <div className='time-container'>
          <span className='clock-time'>{time.format('HH:mm:ss')}</span>
          {/* <span className='formatted-day'> {formattedDay}</span> */}
        </div>

        <span className='separator'> | </span>
        <div className='date-container'>
          <span className='clock-date'>{formattedDate}</span>
        </div>
      </div>
    </div>
  )
}

export default Clock
