import './index.css'
import { Display as Title } from './ui/Title/Display'
import Entry from './ui/Journal/Display'
import { HydrationTracker } from './ui/Hydration/HydrationTracker'
import Errands from './ui/Errands/Display'
import { Water } from './ui/Water/Display'
function App() {
  return (
    <>
      <div className='main-page'>
        <Title />
        <div>
          <div className='water-app-border'>
            <Water />
          </div>
          <HydrationTracker />

          <Entry />

          <Errands />
        </div>
      </div>
    </>
  )
}

export default App
