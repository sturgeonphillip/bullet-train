export function debounceAsync<Args extends unknown[], R>(
  fn: (...args: Args) => Promise<R>,
  delay = 0
): (...args: Args) => Promise<R> {
  let timeout: ReturnType<typeof setTimeout> | undefined

  return (...args: Args): Promise<R> => {
    return new Promise<R>((resolve, reject) => {
      if (timeout !== undefined) clearTimeout(timeout)
      timeout = setTimeout(() => {
        fn(...args)
          .then(resolve)
          .catch(reject)
      }, delay)
    })
  }
}
