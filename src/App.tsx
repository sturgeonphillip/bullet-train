import './index.css'
import Clock from './ui/Clock/Clock'
import Entry from './ui/Journal/Display'
import { HydrationTracker } from './ui/Hydration/HydrationTracker'
import Errands from './ui/Errands/Display'

function App() {
  return (
    <>
      <div>
        <div className='title-clock-container'>
          <Clock />
        </div>
        <HydrationTracker />

        <Entry />

        <Errands />
      </div>
    </>
  )
}

export default App
