import { useState, useEffect } from 'react'

export const Clock = () => {
  const [time, setTime] = useState(new Date())
  const [today, setToday] = useState(new Date())

  useEffect(() => {
    const timer = setTimeout(() => {
      setTime(new Date())
      setToday(new Date())
    }, 1000)

    return () => clearTimeout(timer)
  }, [time, today])

  const formatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const formattedDate = formatter.format(today)

  return (
    <>
      <div id='clock'>
        <h1
          id='clock'
          className='clock-time'
        >
          {time.toLocaleTimeString('en-US', { hour12: false })}
        </h1>
        <p className='clock-date'>{formattedDate}</p>
      </div>
    </>
  )
}
