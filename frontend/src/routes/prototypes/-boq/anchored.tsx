import { SECTIONS, measureLine, totalsOf } from './model'
import { Blank, GrandTotal, Header, LinePanel, Title, useSelection, type PageProps } from './page'
import { BoqTable, Summary, money } from './parts'

/** A solid burgundy block holds the grand total in one place, whatever is open below it. */
export function Anchored({ boq, dispatch, theme, onTheme }: PageProps) {
  const { selected, select, close } = useSelection(boq)
  const section = SECTIONS.find(({ id }) => id === selected?.line.section)
  const amount = selected && measureLine(selected.line).amount

  return (
    <div className="mx-auto max-w-360 px-8 pt-8 pb-32">
      <Header theme={theme} onTheme={onTheme} />
      <main className="mt-12">
        <div className="mb-8"><Title boq={boq} /></div>
        {boq.lines.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface"><Blank dispatch={dispatch} /></div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_28rem] items-start gap-6">
            <BoqTable boq={boq} dispatch={dispatch} framed selectedId={selected?.line.id ?? null} onSelect={select} />
            <aside className="sticky top-6 flex max-h-[calc(100vh-3rem)] flex-col gap-4">
              <div className="on-burgundy min-h-0 shrink-0 rounded-xl bg-surface p-5 text-ink">
                <GrandTotal boq={boq} />
                {selected && section ? (
                  <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
                    <div className="flex justify-between"><dt className="text-muted">This line</dt><dd className="font-numeric tabular-nums">{amount === null ? '–' : money(amount)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted">{section.name}</dt><dd className="font-numeric tabular-nums">{money(totalsOf(boq).stages[section.id])}</dd></div>
                  </dl>
                ) : (
                  <div className="mt-4"><Summary boq={boq} dispatch={dispatch} breakdownOnly /></div>
                )}
              </div>
              {selected && (
                <div className="min-h-0 overflow-y-auto rounded-xl border border-line bg-surface p-5">
                  <LinePanel boq={boq} dispatch={dispatch} selected={selected} onClose={close} closeLabel="Show full summary" />
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}
