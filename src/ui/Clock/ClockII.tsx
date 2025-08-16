import { useState, useEffect } from 'react'

const Clock = () => {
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
      <div className='clock-container'>
        <h1 className='bt-title'>
          <a
            href='http://localhost:3001'
            rel='noopener nonreferrer'
          >
            bullet-train
          </a>
        </h1>

        <div id='clock'>
          <h2 className='clock-time'>
            {time.toLocaleTimeString('en-US', { hour12: false })}
          </h2>
          <p className='clock-date'>
            {formattedDate} | {/* Pipe separator*/}
          </p>
        </div>
      </div>
    </>
  )
}

export default Clock
