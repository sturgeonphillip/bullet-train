import bottleTallySrc from '../../assets/images/cerulean-nalgene-sketch.svg'
import { BottleTallyProps } from '../../types/appTypes'

const BottleTallyComponent = ({ onRemove, completed }: BottleTallyProps) => {
  return (
    <>
      <div className='tally-item'>
        {completed > 0 && (
          <button
            className='tally-delete'
            onClick={onRemove}
            title='remove bottle'
          >
            <svg
              viewBox='0 0 24 24'
              width='12'
              height='12'
              aria-hidden='true'
            >
              <path
                d='M6 6L18 18M18 6L6 18'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              />
            </svg>
          </button>
        )}

        <img
          src={bottleTallySrc}
          alt='bottle completed'
          className='tally-icon'
        />
      </div>
    </>
  )
}

export { BottleTallyComponent }
