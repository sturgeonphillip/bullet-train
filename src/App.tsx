import './index.css'
import { Display as Title } from './ui/Title/Display'
import Entry from './ui/Journal/Display'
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

          <Entry />

          <Errands />
        </div>
      </div>
    </>
  )
}

export default App
