import { debounceAsync } from './debounceAsync'

const patchTotalOunces = async (
  dateKey: string,
  total: number,
  i: number = 1
) => {
  console.log('patchTotalOunces!', i)

  try {
    const res = await fetch(
      `http://localhost:3001/entries/${dateKey}/hydration`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ totalOz: total }),
      }
    )

    if (!res.ok) {
      console.error('Failed to patch hydration:', res.status, res.statusText)
    }
  } catch (err) {
    console.error('Error patching hydration:', err)
  }

  // await fetch(`http://localhost:3001/hydration/${dateKey}`, {
  //   method: 'PATCH',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({ totalOz: total }),
  // })
}

export const debouncePatchTotalOunces = debounceAsync(patchTotalOunces, 500)
