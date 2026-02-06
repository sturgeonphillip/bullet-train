import bottleTallySrc from '../../assets/cerulean-nalgene-sketch.svg'
import { BottleTallyProps } from '../../types/appTypes'

export const BottleTally = ({
  size = 40,
  style,
  ...props
}: BottleTallyProps) => {
  return (
    <div>
      <img
        src={bottleTallySrc}
        alt='Bottle Tally'
        style={{
          width: size,
          height: size,
          background: 'transparent',
          ...style,
        }}
        {...props}
      />
    </div>
  )
}

/**
 * import { BottleTally } from './BottleTally'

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
        onRemove={() => ''}
        completed={3}
        className='tally-icon'
      />
    </div>
  )
}

export { BottleTallyWithDelete }

 */
