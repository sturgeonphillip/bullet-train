import { Title } from './Title'
import { Clock } from './Clock'

export const Display = () => {
  return (
    <>
      <div className='title-clock-div'>
        <Title />
        <Clock />
      </div>
    </>
  )
}
