// Throwaway prototype, round 3: where the grand total sits. Delete once one is chosen.
import { createFileRoute } from '@tanstack/react-router'
import { useLayoutEffect, useReducer, useState } from 'react'

import { Blend } from './-boq/blend'
import { FooterBar } from './-boq/footer-bar'
import { blankBoq, boqReducer } from './-boq/model'
import type { Theme } from './-boq/page'
import { textButton } from './-boq/parts'
import { Picker } from './-boq/picker'
import { Receipt } from './-boq/receipt'
import './-boq/palettes.css'

const VARIANTS = [
  { name: 'Receipt', View: Receipt },
  { name: 'Footer bar', View: FooterBar, usesBottom: true },
  { name: 'Blend', View: Blend },
]

const THEME_KEY = 'prototype-theme'

export const Route = createFileRoute('/prototypes/boq')({
  validateSearch: (search) => ({ v: [1, 2, 3].includes(Number(search.v)) ? Number(search.v) : 1 }),
  component: BoqPrototype,
})

/** The saved choice, or the device setting until one is made. */
function initialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function BoqPrototype() {
  const { v } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [boq, dispatch] = useReducer(boqReducer, blankBoq)
  const [replays, setReplays] = useState(0)
  const [theme, setTheme] = useState(initialTheme)
  const { View, usesBottom } = VARIANTS[v - 1]

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    return () => {
      delete root.dataset.theme
    }
  }, [theme])

  return (
    <div className="palette-ledger min-h-screen min-w-5xl bg-page text-ink">
      <View
        key={`${v}-${replays}`}
        boq={boq}
        dispatch={dispatch}
        theme={theme}
        onTheme={(next) => {
          localStorage.setItem(THEME_KEY, next)
          setTheme(next)
        }}
      />

      {boq.undo && (
        <div role="status" className={`fixed left-8 z-20 ${usesBottom ? 'bottom-24' : 'bottom-6'} flex items-center gap-3 rounded-xl border border-line bg-raised py-2 pr-2 pl-4 text-sm shadow-float`}>
          {boq.undo.text}
          <button autoFocus className={textButton} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
        </div>
      )}

      <Picker
        names={VARIANTS.map(({ name }) => name)}
        current={v - 1}
        position={usesBottom ? 'top' : undefined}
        onSelect={(i) => {
          dispatch({ type: 'clearFocus' })
          navigate({ search: { v: i + 1 }, replace: true, resetScroll: false })
        }}
        onReplay={() => {
          dispatch({ type: 'clearFocus' })
          setReplays((n) => n + 1)
        }}
      />
    </div>
  )
}
