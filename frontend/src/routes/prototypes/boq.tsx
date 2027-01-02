// Throwaway prototype: three ways to show the measurements behind a BOQ line. Delete once one is chosen.
import { createFileRoute } from '@tanstack/react-router'
import { useReducer, useState } from 'react'

import { Inspector } from './-boq/inspector'
import { MeasurementBook } from './-boq/measurement-book'
import { blankBoq, boqReducer, totalsOf } from './-boq/model'
import { money, primaryButton, secondaryButton, textButton } from './-boq/parts'
import { Picker } from './-boq/picker'
import { Unfold } from './-boq/unfold'

const VARIANTS = [
  { name: 'Unfold', View: Unfold },
  { name: 'Inspector', View: Inspector },
  { name: 'Measurement book', View: MeasurementBook },
]

export const Route = createFileRoute('/prototypes/boq')({
  validateSearch: (search) => ({ v: [1, 2, 3].includes(Number(search.v)) ? Number(search.v) : 1 }),
  component: BoqPrototype,
})

function BoqPrototype() {
  const { v } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [boq, dispatch] = useReducer(boqReducer, blankBoq)
  const [replays, setReplays] = useState(0)
  const { View } = VARIANTS[v - 1]
  const blank = boq.lines.length === 0

  return (
    <div className="mx-auto min-h-screen max-w-360 min-w-5xl px-8 pt-8 pb-32">
      <header className="mb-12 flex items-center gap-6">
        <picture>
          <source srcSet="/brand/logo-on-dark.svg" media="(prefers-color-scheme: dark)" />
          <img src="/brand/logo.svg" alt="Nirmaan Sahayak" className="h-10" />
        </picture>
        <p className="border-l border-line pl-6 text-sm">
          <span className="font-medium">Two-storey house</span> <span className="text-muted">Lalitpur</span>
        </p>
      </header>

      <main>
        <div className="mb-8 flex items-end justify-between gap-8">
          <div>
            <h1 className="text-title font-semibold">Bill of quantities</h1>
            {boq.lines.some((l) => l.sampleRate !== null) && (
              <p className="mt-1 text-sm text-muted">Sample rates are placeholders, not DUDBC rates.</p>
            )}
          </div>
          {!blank && (
            <p className="text-right">
              <span className="block text-sm text-muted">Grand total with VAT</span>
              <span className="font-numeric text-title font-semibold tabular-nums">NRs {money(totalsOf(boq).grand)}</span>
            </p>
          )}
        </div>

        {blank ? (
          <section className="rounded-xl border border-line bg-surface px-8 py-24 text-center">
            <h2 className="text-xl font-semibold">This BOQ is blank</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              Add the first item of work, starting below ground with the sub structure. You can also load a sample house to look around.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <button className={primaryButton} onClick={() => dispatch({ type: 'addLine', section: 'sub' })}>Add first line</button>
              <button className={secondaryButton} onClick={() => dispatch({ type: 'loadSample' })}>Load sample</button>
            </div>
          </section>
        ) : (
          <View key={`${v}-${replays}`} boq={boq} dispatch={dispatch} />
        )}
      </main>

      {boq.undo && (
        <div role="status" className="fixed bottom-6 left-8 z-20 flex items-center gap-3 rounded-xl border border-line bg-raised py-2 pr-2 pl-4 text-sm shadow-float">
          {boq.undo.text}
          <button autoFocus className={textButton} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
        </div>
      )}

      <Picker
        names={VARIANTS.map(({ name }) => name)}
        current={v - 1}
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
