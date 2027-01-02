import { useEffect, useLayoutEffect, useRef } from 'react'

import './picker.css'

export function Picker({
  names, current, position, onSelect, onReplay,
}: {
  names: string[]
  current: number
  /** 'top' when the variant itself uses the bottom of the window. */
  position?: 'top'
  onSelect: (index: number) => void
  onReplay: () => void
}) {
  const picker = useRef<HTMLElement>(null)
  const highlight = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const move = () => {
      const item = picker.current?.querySelector<HTMLElement>('[data-active]')
      if (!item || !highlight.current) return
      highlight.current.style.width = `${item.offsetWidth}px`
      highlight.current.style.transform = `translateX(${item.offsetLeft}px)`
    }
    move()
    window.addEventListener('resize', move)
    return () => window.removeEventListener('resize', move)
  }, [current])

  useEffect(() => {
    // Enable the slide only after first paint, so load doesn't animate.
    requestAnimationFrame(() => requestAnimationFrame(() => picker.current?.setAttribute('data-ready', '')))
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable) return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= names.length) onSelect(n - 1)
      else if (e.key === 'ArrowRight') onSelect((current + 1) % names.length)
      else if (e.key === 'ArrowLeft') onSelect((current - 1 + names.length) % names.length)
      else if (e.key === 'r' || e.key === 'R') onReplay()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  return (
    <nav ref={picker} className="proto-picker" data-position={position} aria-label="Prototype variants">
      <span ref={highlight} className="proto-picker-highlight" aria-hidden="true" />
      {names.map((name, i) => (
        <button
          key={name}
          className="proto-picker-item"
          data-active={i === current ? '' : undefined}
          aria-current={i === current ? 'true' : undefined}
          onClick={() => onSelect(i)}
        >
          {name}
        </button>
      ))}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button className="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)" onClick={onReplay}>↻</button>
    </nav>
  )
}
