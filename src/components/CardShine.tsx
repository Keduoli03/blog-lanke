import type { PointerEvent } from 'react'

export function followCardPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const card = event.currentTarget
  const bounds = card.getBoundingClientRect()
  card.style.setProperty('--shine-x', `${event.clientX - bounds.left}px`)
  card.style.setProperty('--shine-y', `${event.clientY - bounds.top}px`)
}

export function CardShine() {
  return <span aria-hidden="true" className="friend-shine" />
}
