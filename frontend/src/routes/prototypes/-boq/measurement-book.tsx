import { useState } from 'react'
import { flushSync } from 'react-dom'

import { measureLine, numberedLines } from './model'
import { BoqTable, MeasurementEditor, Summary, countLabel, money, textButton, type VariantProps } from './parts'

const NOTHING_OPEN: ReadonlySet<number> = new Set()

/** Two views of one BOQ: the priced list, and one continuous sheet of every measurement. */
export function MeasurementBook({ boq, dispatch }: VariantProps) {
  const [view, setView] = useState<'boq' | 'sheet'>('boq')
  const [targetId, setTargetId] = useState<number | null>(null)
  const lines = numberedLines(boq.lines)

  const goTo = (nextView: 'boq' | 'sheet', id: number) => {
    // The other view must be on the page before it can be scrolled to.
    flushSync(() => {
      setView(nextView)
      setTargetId(id)
    })
    const target = document.getElementById(`${nextView === 'sheet' ? 'sheet' : 'measure'}-${id}`)
    target?.scrollIntoView({ block: nextView === 'sheet' ? 'start' : 'center' })
    target?.focus({ preventScroll: true })
  }

  const tab = (id: 'boq' | 'sheet', name: string) => (
    <button
      aria-current={view === id ? 'page' : undefined}
      className={`-mb-px border-b-2 px-1 py-3 text-sm font-medium ${
        view === id ? 'border-brand-text text-brand-text' : 'border-transparent text-muted hover:text-ink'
      }`}
      onClick={() => setView(id)}
    >
      {name}
    </button>
  )

  return (
    <>
      <nav aria-label="BOQ views" className="mb-8 flex gap-6 border-b border-line">
        {tab('boq', 'Priced BOQ')}
        {tab('sheet', 'Measurements')}
      </nav>

      {view === 'boq' ? (
        <>
          <BoqTable
            boq={boq}
            dispatch={dispatch}
            openIds={NOTHING_OPEN}
            measureLabel={(line) => `Go to ${countLabel(line)}`}
            onMeasure={({ id }) => goTo('sheet', id)}
          />
          <div className="mt-12 ml-auto max-w-xl"><Summary boq={boq} dispatch={dispatch} /></div>
        </>
      ) : (
        <div className="grid grid-cols-[16rem_minmax(0,1fr)] items-start gap-8">
          <nav aria-label="Lines" className="sticky top-8 max-h-[calc(100vh-8rem)] overflow-y-auto text-sm">
            <ul>
              {lines.map(({ line, number }) => (
                <li key={line.id}>
                  <button
                    aria-current={targetId === line.id ? 'true' : undefined}
                    className={`flex w-full gap-3 rounded-lg px-3 py-2 text-left hover:bg-sunken ${targetId === line.id ? 'bg-sunken font-medium' : 'text-muted'}`}
                    onClick={() => goTo('sheet', line.id)}
                  >
                    <span className="font-numeric tabular-nums">{number}</span>
                    <span className="line-clamp-2 min-w-0 wrap-break-word">{line.description || 'New line'}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="rounded-xl border border-line bg-surface">
            {lines.map(({ line, number }, i) => {
              const { quantity } = measureLine(line)
              return (
                <section
                  key={line.id}
                  id={`sheet-${line.id}`}
                  tabIndex={-1}
                  aria-label={`Line ${number}`}
                  className={`p-6 outline-none ${i ? 'border-t border-line' : ''}`}
                >
                  <div className="mb-4 flex items-start gap-4">
                    <span className="font-numeric text-muted tabular-nums">{number}</span>
                    <h2 className="min-w-0 flex-1 font-semibold wrap-break-word">{line.description || 'New line'}</h2>
                    <span className="shrink-0 font-numeric font-semibold tabular-nums">
                      {quantity === null ? '–' : `${money(quantity)} ${line.unit}`}
                    </span>
                    <button className={`${textButton} -mt-0.5 shrink-0`} onClick={() => goTo('boq', line.id)}>
                      Back to price<span className="sr-only"> of line {number}</span>
                    </button>
                  </div>
                  <MeasurementEditor line={line} boq={boq} dispatch={dispatch} />
                </section>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}
