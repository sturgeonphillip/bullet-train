import { debounceAsync } from './debounceAsync'

const patchTotalOz = async (dateKey: string, total: number) => {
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
      console.error(
        'Error patching hydration (inside debouncer):',
        res.status,
        res.statusText
      )
    }
  } catch (err) {
    console.error('Error patching hydration:', err)
  }
}

export const debouncePatchTotalOz = debounceAsync(patchTotalOz, 500)
