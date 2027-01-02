import { useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

import { numberedLines, totalsOf, type Boq } from './model'
import { MeasurementEditor, Summary, money, primaryButton, secondaryButton, textButton, type VariantProps } from './parts'

export type Theme = 'light' | 'dark'
export type PageProps = VariantProps & { theme: Theme; onTheme: (theme: Theme) => void }

export function ThemeSwitch({ theme, onTheme }: Pick<PageProps, 'theme' | 'onTheme'>) {
  return (
    <div role="group" aria-label="Colour mode" className="flex gap-1 rounded-lg border border-line p-1 text-sm">
      {(['light', 'dark'] as const).map((mode) => (
        <button
          key={mode}
          aria-pressed={theme === mode}
          className={`rounded-md px-3 py-1 font-medium ${theme === mode ? 'bg-ink text-page' : 'text-muted hover:text-ink'}`}
          onClick={() => onTheme(mode)}
        >
          {mode === 'light' ? 'Light' : 'Dark'}
        </button>
      ))}
    </div>
  )
}

export function Header({ theme, onTheme, children }: Pick<PageProps, 'theme' | 'onTheme'> & { children?: ReactNode }) {
  return (
    <header className="flex items-center gap-6">
      <img src={theme === 'dark' ? '/brand/logo-on-dark.svg' : '/brand/logo.svg'} alt="Nirmaan Sahayak" className="h-10" />
      <p className="border-l border-line pl-6 text-sm">
        <span className="font-medium">Two-storey house</span> <span className="text-muted">Lalitpur</span>
      </p>
      <div className="ml-auto flex items-center gap-8">
        {children}
        <ThemeSwitch theme={theme} onTheme={onTheme} />
      </div>
    </header>
  )
}

export function Title({ boq }: { boq: Boq }) {
  return (
    <div>
      <h1 className="text-title font-semibold">Bill of quantities</h1>
      {boq.lines.some((l) => l.sampleRate !== null) && (
        <p className="mt-1 text-sm text-muted">Sample rates are placeholders, not DUDBC rates.</p>
      )}
    </div>
  )
}

export function GrandTotal({ boq, inline = false }: { boq: Boq; inline?: boolean }) {
  return (
    <p data-testid="grand-total" className={inline ? 'flex items-baseline gap-4' : ''}>
      <span className="block text-sm text-muted">Grand total with VAT</span>
      <span className="font-numeric text-title font-semibold whitespace-nowrap tabular-nums">NRs {money(totalsOf(boq).grand)}</span>
    </p>
  )
}

/** The summary without its grand total, for layouts that show the total below it. */
export function SummaryAbove({ boq, dispatch }: VariantProps) {
  return (
    <div className={entrance}>
      <div className="flex items-baseline justify-between pb-3">
        <h2 className="text-xl font-semibold">Summary</h2>
        <span className="text-sm text-muted">NRs</span>
      </div>
      <Summary boq={boq} dispatch={dispatch} breakdownOnly />
    </div>
  )
}

export function Blank({ dispatch }: Pick<PageProps, 'dispatch'>) {
  return (
    <section className="py-24 text-center">
      <h2 className="text-xl font-semibold">This BOQ is blank</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        Add the first item of work, starting below ground with the sub structure. You can also load a sample house to look around.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <button className={`${primaryButton} py-2.5`} onClick={() => dispatch({ type: 'addLine', section: 'sub' })}>Add first line</button>
        <button className={`${secondaryButton} py-2.5`} onClick={() => dispatch({ type: 'loadSample' })}>Load sample</button>
      </div>
    </section>
  )
}

/** Which line the panel shows. Opening moves focus into the panel and closing returns it to the line. */
export function useSelection(boq: Boq, initialId: number | null = null) {
  const [selectedId, setSelectedId] = useState(initialId)
  const lines = numberedLines(boq.lines)
  const index = lines.findIndex(({ line }) => line.id === selectedId)

  return {
    selected: index === -1 ? null : lines[index],
    select: (id: number) => {
      // The heading must be on the page before it can take focus.
      flushSync(() => setSelectedId(id))
      document.getElementById('line-heading')?.focus({ preventScroll: true })
    },
    close: () => {
      document.getElementById(`measure-${selectedId}`)?.focus()
      setSelectedId(null)
    },
    /** Moves to a neighbouring line, or is undefined at either end. */
    step: (by: 1 | -1) => {
      const target = index === -1 ? undefined : lines[index + by]
      return target && (() => {
        setSelectedId(target.line.id)
        document.getElementById(`measure-${target.line.id}`)?.scrollIntoView({ block: 'nearest' })
      })
    },
  }
}

export function StepButtons({ step }: Pick<ReturnType<typeof useSelection>, 'step'>) {
  const previous = step(-1)
  const next = step(1)
  // aria-disabled, not disabled, so keyboard focus is kept at either end.
  const button = `${secondaryButton} py-1.5 aria-disabled:opacity-40`
  return (
    <div className="flex justify-between">
      <button className={button} aria-disabled={!previous} onClick={previous}>Previous line</button>
      <button className={button} aria-disabled={!next} onClick={next}>Next line</button>
    </div>
  )
}

export const entrance =
  'transition-[opacity,translate] duration-200 ease-out starting:opacity-0 motion-safe:starting:translate-x-2'

export function LinePanel({
  boq, dispatch, selected, onClose, closeLabel = 'Back to summary',
}: VariantProps & {
  selected: ReturnType<typeof numberedLines>[number]
  onClose: () => void
  closeLabel?: string
}) {
  const { line, number } = selected
  return (
    <div className={entrance} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">Line {number}</span>
        <button className={`${textButton} -mr-2`} onClick={onClose}>{closeLabel}</button>
      </div>
      <h2 id="line-heading" tabIndex={-1} className="mt-1 mb-6 text-base font-semibold wrap-break-word outline-none">
        {line.description || 'New line'}
      </h2>
      <MeasurementEditor key={line.id} line={line} boq={boq} dispatch={dispatch} />
    </div>
  )
}
