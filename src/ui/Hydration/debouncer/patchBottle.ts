// TODO: no longer used?
import { debounceAsync } from './debounceAsync'
export interface BottleStateProps {
  id: string
  ounces: number
  capacity: number
  complete: boolean
}
const patchBottle = async (dateKey: string, bottle: BottleStateProps) => {
  await fetch(`/api/hydration/${dateKey}/${bottle.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ounces: bottle.ounces }),
  })
}

export const debouncePatchBottle = debounceAsync(patchBottle, 500)
