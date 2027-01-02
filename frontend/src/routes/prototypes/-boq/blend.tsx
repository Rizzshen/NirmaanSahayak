import { Blank, GrandTotal, Header, LinePanel, StepButtons, Title, entrance, useSelection, type PageProps } from './page'
import { BoqTable, Summary } from './parts'

/** Ledger's open table, with Anchored's burgundy block holding only the grand total, which never moves. */
export function Blend({ boq, dispatch, theme, onTheme }: PageProps) {
  const { selected, select, close, step } = useSelection(boq)

  return (
    <div className="mx-auto max-w-360 px-10 pt-8 pb-32">
      <Header theme={theme} onTheme={onTheme} />
      <main className="mt-14">
        <div className="mb-10"><Title boq={boq} /></div>
        {boq.lines.length === 0 ? (
          <div className="border-y border-line"><Blank dispatch={dispatch} /></div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_27rem] items-start gap-10">
            <BoqTable boq={boq} dispatch={dispatch} ruledTotals selectedId={selected?.line.id ?? null} onSelect={select} />
            <aside className="sticky top-6 flex max-h-[calc(100vh-3rem)] flex-col">
              <div className="on-burgundy shrink-0 rounded-xl bg-surface px-5 py-4 text-ink"><GrandTotal boq={boq} /></div>
              <div className="min-h-0 overflow-y-auto px-5 pt-5 pb-2">
                {selected ? (
                  <LinePanel key="line" boq={boq} dispatch={dispatch} selected={selected} onClose={close} />
                ) : (
                  <div key="summary" className={entrance}><Summary boq={boq} dispatch={dispatch} breakdownOnly /></div>
                )}
              </div>
              {selected && <div className="shrink-0 border-t border-line px-5 pt-3"><StepButtons step={step} /></div>}
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
