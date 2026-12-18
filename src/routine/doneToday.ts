/** Which routines were finished today: kept on this device only. */
const KEY = 'aven-routines-done'

const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function read(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, string>
  } catch {
    return {}
  }
}

export function doneToday(id: string): boolean {
  return read()[id] === today()
}

export function markDone(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [id]: today() }))
  } catch {
    // Only a convenience.
  }
}
