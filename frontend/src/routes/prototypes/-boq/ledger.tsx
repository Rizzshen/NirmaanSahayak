import { Blank, GrandTotal, Header, LinePanel, Title, entrance, useSelection, type PageProps } from './page'
import { BoqTable, Summary } from './parts'

/** No boxes: rows sit on the page, and thin rules do all the separating. */
export function Ledger({ boq, dispatch, theme, onTheme }: PageProps) {
  const { selected, select, close } = useSelection(boq)

  return (
    <div className="mx-auto max-w-360 px-10 pt-8 pb-32">
      <Header theme={theme} onTheme={onTheme} />
      <main className="mt-14">
        <div className="mb-10 flex items-end justify-between gap-8">
          <Title boq={boq} />
          {boq.lines.length > 0 && <div className="text-right"><GrandTotal boq={boq} /></div>}
        </div>
        {boq.lines.length === 0 ? (
          <div className="border-y border-line"><Blank dispatch={dispatch} /></div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_27rem] items-start gap-10">
            <BoqTable boq={boq} dispatch={dispatch} ruledTotals selectedId={selected?.line.id ?? null} onSelect={select} />
            <aside className="sticky top-0 max-h-screen overflow-y-auto border-l border-line py-6 pr-1 pl-8">
              {selected ? (
                <LinePanel key="line" boq={boq} dispatch={dispatch} selected={selected} onClose={close} />
              ) : (
                <div key="summary" className={entrance}><Summary boq={boq} dispatch={dispatch} /></div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
