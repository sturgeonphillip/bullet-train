import './index.css'
import { Display as Title } from './ui/Title/Display'
import Entry from './ui/Journal/Display'
import { HydrationTracker } from './ui/Hydration/HydrationTracker'
import Errands from './ui/Errands/Display'

function App() {
  return (
    <>
      <div className='main-page'>
        <Title />
        <div>
          <HydrationTracker />

          <Entry />

          <Errands />
        </div>
      </div>
    </>
  )
}

export default App
