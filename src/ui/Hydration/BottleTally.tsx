import bottleTallySrc from '../../assets/cerulean-nalgene-sketch.svg'
import { BottleTallyProps } from '../../types/appTypes'

export const BottleTally = ({
  size = 40,
  style,
  ...props
}: BottleTallyProps) => {
  return (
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
  )
}
