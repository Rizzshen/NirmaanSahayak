import { useEffect, useRef, useState } from 'react'

import { numberedLines, type Line } from './model'
import { BoqTable, MeasurementEditor, Summary, countLabel, textButton, type VariantProps } from './parts'

const entrance =
  'transition-[opacity,translate] duration-200 ease-out starting:opacity-0 motion-safe:starting:translate-x-2'

/** A fixed panel beside the table: the summary, or the measurements of the selected line. */
export function Inspector({ boq, dispatch }: VariantProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const selected = numberedLines(boq.lines).find(({ line }) => line.id === selectedId)

  const close = () => {
    document.getElementById(`measure-${selectedId}`)?.focus()
    setSelectedId(null)
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_27rem] items-start gap-8">
      <BoqTable
        boq={boq}
        dispatch={dispatch}
        highlight
        openIds={new Set(selected ? [selected.line.id] : [])}
        measureLabel={countLabel}
        onMeasure={({ id }) => setSelectedId(id)}
      />
      <aside className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto rounded-xl border border-line bg-surface p-6">
        {selected ? (
          <div key="line" className={entrance} onKeyDown={(e) => e.key === 'Escape' && close()}>
            <LineHeading key={selected.line.id} line={selected.line} no={selected.number} onClose={close} />
            <MeasurementEditor key={`editor-${selected.line.id}`} stacked line={selected.line} boq={boq} dispatch={dispatch} />
          </div>
        ) : (
          <div key="summary" className={entrance}><Summary boq={boq} dispatch={dispatch} /></div>
        )}
      </aside>
    </div>
  )
}

function LineHeading({ line, no, onClose }: { line: Line; no: string; onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">Line {no}</span>
        <button className={`${textButton} -mr-2`} onClick={onClose}>Back to summary</button>
      </div>
      <h2 ref={heading} tabIndex={-1} className="mt-1 text-base font-semibold wrap-break-word outline-none">
        {line.description || 'New line'}
      </h2>
    </div>
  )
}
