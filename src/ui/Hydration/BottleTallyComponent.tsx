import bottleTallySrc from '../../assets/cerulean-nalgene-sketch.svg'
import { BottleTallyProps } from '../../types/appTypes'

const BottleTallyComponent = ({
  size = 40,
  onRemove,
  completed,
}: BottleTallyProps) => {
  return (
    <>
      <div>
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

          <img
            src={bottleTallySrc}
            alt='Bottle Tally'
            style={{
              width: size,
              height: size,
              background: 'transparent',
            }}
          />
        </div>
      </div>
    </>
  )
}

export { BottleTallyComponent }
