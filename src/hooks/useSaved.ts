import { useSyncExternalStore } from 'react'

const KEY = 'aurexiva_saved'

const read = (): string[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

let saved = read()
const listeners = new Set<() => void>()

const publish = (next: string[]) => {
  saved = next
  listeners.forEach((listener) => listener())
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) publish(read())
})

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const toggleSaved = (id: string) => {
  const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage blocked or full: the item stays saved until the page is closed.
  }
  publish(next)
}

/** Products the shopper has hearted, kept on this device. */
export const useSaved = () => ({ savedIds: useSyncExternalStore(subscribe, () => saved), toggleSaved })
