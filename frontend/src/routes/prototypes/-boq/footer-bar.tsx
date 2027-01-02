import { Blank, GrandTotal, Header, LinePanel, StepButtons, SummaryAbove, Title, useSelection, type PageProps } from './page'
import { BoqTable } from './parts'

/** The grand total runs along the bottom of the window, under both the table and the panel. */
export function FooterBar({ boq, dispatch, theme, onTheme }: PageProps) {
  const { selected, select, close, step } = useSelection(boq)
  const excluded = boq.lines.filter((l) => l.excluded).length

  return (
    <>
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
            <aside className="sticky top-6 flex max-h-[calc(100vh-12rem)] flex-col border-l border-line">
              <div className="min-h-0 overflow-y-auto pr-1 pb-4 pl-8">
                {selected ? (
                  <LinePanel key="line" boq={boq} dispatch={dispatch} selected={selected} onClose={close} />
                ) : (
                  <SummaryAbove key="summary" boq={boq} dispatch={dispatch} />
                )}
              </div>
              {selected && <div className="shrink-0 border-t border-line pt-3 pr-1 pl-8"><StepButtons step={step} /></div>}
            </aside>
          </main>
        )}
      </div>
      {boq.lines.length > 0 && (
        <footer className="on-burgundy fixed inset-x-0 bottom-0 z-10 bg-surface text-ink">
          <div className="mx-auto flex max-w-360 items-center justify-between px-10 py-3">
            <p className="text-sm text-muted">
              {boq.lines.length} {boq.lines.length === 1 ? 'line' : 'lines'}{excluded > 0 && `, ${excluded} excluded`}
            </p>
            <GrandTotal boq={boq} inline />
          </div>
        </footer>
      )}
    </>
  )
}
