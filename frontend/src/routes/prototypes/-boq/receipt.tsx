import { Blank, GrandTotal, Header, LinePanel, StepButtons, SummaryAbove, Title, useSelection, type PageProps } from './page'
import { BoqTable } from './parts'

/** The side panel reads like a receipt: the breakdown first, then the grand total closing it. */
export function Receipt({ boq, dispatch, theme, onTheme }: PageProps) {
  const { selected, select, close, step } = useSelection(boq)

  return (
    <div className="mx-auto max-w-360 px-10 pt-8 pb-32">
      <Header theme={theme} onTheme={onTheme} />
      {boq.lines.length === 0 ? (
        <main className="mt-10"><Title boq={boq} /><div className="mt-10 border-y border-line"><Blank dispatch={dispatch} /></div></main>
      ) : (
        <main className="mt-10 grid grid-cols-[minmax(0,1fr)_27rem] items-start gap-10">
          <div>
            <div className="mb-8"><Title boq={boq} /></div>
            <BoqTable boq={boq} dispatch={dispatch} ruledTotals selectedId={selected?.line.id ?? null} onSelect={select} />
          </div>
          {/* Short enough that the total is on screen before any scrolling, with the header above it. */}
          <aside className="sticky top-6 flex max-h-[calc(100vh-8.5rem)] flex-col">
            <div className="min-h-0 overflow-y-auto px-5 pb-4">
              {selected ? (
                <LinePanel key="line" boq={boq} dispatch={dispatch} selected={selected} onClose={close} />
              ) : (
                <SummaryAbove key="summary" boq={boq} dispatch={dispatch} />
              )}
            </div>
            {selected && <div className="shrink-0 border-t border-line px-5 py-3"><StepButtons step={step} /></div>}
            <div className="on-burgundy shrink-0 rounded-xl bg-surface px-5 py-4 text-right text-ink"><GrandTotal boq={boq} /></div>
          </aside>
        </main>
      )}
    </div>
  )
}
