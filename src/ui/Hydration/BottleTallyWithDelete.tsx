import { BottleTally } from './BottleTally'

interface BottleTallyWithDeleteProps {
  size?: number
  onRemove: () => void
  completed: number
}

const BottleTallyWithDelete = ({
  size = 32,
  onRemove,
  completed,
}: BottleTallyWithDeleteProps) => {
  return (
    <div className='delete-container'>
      {completed > 0 && (
        <button
          onClick={onRemove}
          className='delete-tally-button'
          title='remove one bottle'
        >
          X
        </button>
      )}
      <BottleTally
        size={size}
        onRemove={() => console.log("There's no onRemove function!")}
        completed={999}
        className='tally-icon'
      />
    </div>
  )
}

export { BottleTallyWithDelete }
