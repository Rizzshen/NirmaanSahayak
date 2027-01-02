import { Blank, GrandTotal, Header, LinePanel, StepButtons, Title, entrance, useSelection, type PageProps } from './page'
import { BoqTable, Summary } from './parts'

/** Fills the window like a desktop app. Each pane scrolls alone, and the panel steps through the lines. */
export function Docked({ boq, dispatch, theme, onTheme }: PageProps) {
  const { selected, select, close, step } = useSelection(boq)

  return (
    <div className="grid h-screen grid-rows-[auto_minmax(0,1fr)]">
      <div className="border-b border-line px-6 py-3">
        <Header theme={theme} onTheme={onTheme}>
          {boq.lines.length > 0 && <div className="text-right"><GrandTotal boq={boq} /></div>}
        </Header>
      </div>
      {boq.lines.length === 0 ? (
        <main className="overflow-y-auto bg-surface p-6"><Title boq={boq} /><Blank dispatch={dispatch} /></main>
      ) : (
        <main className="grid min-h-0 grid-cols-[minmax(0,1fr)_28rem]">
          <div className="overflow-y-auto bg-surface pb-24">
            <div className="px-3 pt-6 pb-4"><Title boq={boq} /></div>
            <BoqTable boq={boq} dispatch={dispatch} selectedId={selected?.line.id ?? null} onSelect={select} />
          </div>
          <aside className="flex min-h-0 flex-col border-l border-line">
            <div className="min-h-0 flex-1 overflow-y-auto p-6">
              {selected ? (
                <LinePanel key="line" boq={boq} dispatch={dispatch} selected={selected} onClose={close} />
              ) : (
                <div key="summary" className={entrance}><Summary boq={boq} dispatch={dispatch} /></div>
              )}
            </div>
            {selected && (
              <div className="border-t border-line px-6 py-3"><StepButtons step={step} /></div>
            )}
          </aside>
        </main>
      )}
    </div>
  )
}
