import './index.css'
// import Clock from './ui/Clock/ClockII'
import ClockIII from './ui/Clock/ClockIII'
import Entry from './ui/Journal/Display'
import { HydrationTracker } from './ui/Hydration/HydrationTracker'
import Errands from './ui/Errands/Display'

function App() {
  return (
    <>
      <div>
        <div className='clock-container'>
          {/* <ClockII />
        <Clock /> */}
          <ClockIII />
        </div>
        <div>
          {/* <div className='display-container'> */}
          <h1>
            <a
              href='http://localhost:3001'
              rel='noopener noreferrer'
              className='bt-title'
            >
              bullet-train
            </a>
          </h1>
          <hr />
          <div>
            <HydrationTracker />
            <Entry />
          </div>
        </div>
        <Errands />
      </div>
    </>
  )
}

export default App

/**
 * const oneDaysAgo = 1754595807528
 * const twoDaysAgo = 1754682207528
 *
 * // now is approx 13:32 on aug 10, 2025
 * const fourHrAgo = 1754843497784
 *
 */
