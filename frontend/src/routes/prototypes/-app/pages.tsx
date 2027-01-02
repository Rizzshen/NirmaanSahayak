import { useEffect, useState, type ReactNode, type Ref } from 'react'

import { totalsOf } from '../-boq/model'
import { Blank, GrandTotal, LinePanel, StepButtons, SummaryAbove, Title, useSelection } from '../-boq/page'
import { BoqTable, money, primaryButton, secondaryButton, textButton, type VariantProps } from '../-boq/parts'
import { AppLink, type PageId } from './nav'
import type { Project } from './projects'

export type HomeProps = { projects: Project[]; onNewProject: () => void }

export function NoProjects({ onNewProject, onLoadSample }: { onNewProject: () => void; onLoadSample: () => void }) {
  return (
    <>
      <h1 className="text-title font-semibold">Projects</h1>
      <section className="mt-10 border-y border-line py-24 text-center">
        <h2 className="text-xl font-semibold">No projects yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted">
          Create one for each house you are estimating. You can also load sample projects to look around.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button className={primaryButton} onClick={onNewProject}>New project</button>
          <button className={`${secondaryButton} py-2.5`} onClick={onLoadSample}>Load sample projects</button>
        </div>
      </section>
    </>
  )
}

/** A screen has one filled button, so this one steps back when the page has a stronger action. */
export function HomeHeading({ onNewProject, quiet = false }: { onNewProject: () => void; quiet?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <h1 className="text-title font-semibold">Projects</h1>
      <button className={quiet ? `${secondaryButton} py-2.5` : primaryButton} onClick={onNewProject}>New project</button>
    </div>
  )
}

export function ProjectSearch({ projects, children }: { projects: Project[]; children: (shown: Project[]) => ReactNode }) {
  const [search, setSearch] = useState('')
  const term = search.trim().toLowerCase()
  const shown = projects.filter((p) => `${p.name} ${p.district}`.toLowerCase().includes(term))
  return (
    <>
      <label className="block max-w-sm text-sm font-medium">
        Find a project
        <input
          type="search"
          className="mt-2 w-full rounded-lg border border-control bg-surface px-3 py-2 font-normal"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      {shown.length === 0 ? (
        <p className="mt-10 text-sm text-muted">No project matches “{search.trim()}”. Try a shorter name or a district.</p>
      ) : (
        children(shown)
      )}
    </>
  )
}

export const grandTotal = ({ boq }: Project) => (boq.lines.length === 0 ? '–' : money(totalsOf(boq).grand))
export const boqSize = ({ boq }: Project) =>
  boq.lines.length === 0 ? 'Blank' : `${boq.lines.length} ${boq.lines.length === 1 ? 'line' : 'lines'}`

export function ProjectTable({ projects }: { projects: Project[] }) {
  const heading = 'border-b border-line px-3 py-3 font-medium text-muted'
  return (
    <table className="mt-6 w-full table-fixed text-sm">
      <thead>
        <tr>
          <th scope="col" className={`${heading} text-left`}>Project</th>
          <th scope="col" className={`${heading} w-44 text-left`}>District</th>
          <th scope="col" className={`${heading} w-32 text-left`}>BOQ</th>
          <th scope="col" className={`${heading} w-48 text-right`}>Grand total (NRs)</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((p) => (
          // The name's link is stretched over the whole row.
          <tr key={p.id} className="relative border-b border-line hover:bg-sunken">
            <td className="px-3 py-4">
              <AppLink target={{ project: p.id, page: 'boq' }} className="font-medium wrap-break-word after:absolute after:inset-0">{p.name}</AppLink>
            </td>
            <td className="px-3 py-4 wrap-break-word text-muted">{p.district}</td>
            <td className="px-3 py-4 text-muted">{boqSize(p)}</td>
            <td className="px-3 py-4 text-right font-numeric tabular-nums">{grandTotal(p)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Every project in one table. */
export function ListHome({ projects, onNewProject }: HomeProps) {
  return (
    <>
      <HomeHeading onNewProject={onNewProject} />
      <div className="mt-8"><ProjectSearch projects={projects}>{(shown) => <ProjectTable projects={shown} />}</ProjectSearch></div>
    </>
  )
}

/** The Receipt layout, chosen in round 3, without its own header. */
export function BoqPage({ boq, dispatch, initialLineId = null }: VariantProps & { initialLineId?: number | null }) {
  const { selected, select, close, step } = useSelection(boq, initialLineId)

  useEffect(() => {
    if (initialLineId === null) return
    document.getElementById(`measure-${initialLineId}`)?.scrollIntoView({ block: 'center' })
    document.getElementById('line-heading')?.focus({ preventScroll: true })
  }, [initialLineId])

  if (boq.lines.length === 0) {
    return <><Title boq={boq} /><div className="mt-10 border-y border-line"><Blank dispatch={dispatch} /></div></>
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_24rem] items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_27rem] 2xl:gap-10">
      <div>
        <div className="mb-8"><Title boq={boq} /></div>
        <BoqTable boq={boq} dispatch={dispatch} ruledTotals selectedId={selected?.line.id ?? null} onSelect={select} />
      </div>
      <aside className="sticky top-8 flex max-h-[calc(100vh-4rem)] flex-col">
        <div className="min-h-0 overflow-y-auto px-4 pb-4">
          {selected ? (
            <LinePanel key="line" boq={boq} dispatch={dispatch} selected={selected} onClose={close} />
          ) : (
            <SummaryAbove key="summary" boq={boq} dispatch={dispatch} />
          )}
        </div>
        {selected && <div className="shrink-0 border-t border-line px-4 py-3"><StepButtons step={step} /></div>}
        <div className="on-burgundy shrink-0 rounded-xl bg-surface px-4 py-4 text-right text-ink"><GrandTotal boq={boq} /></div>
      </aside>
      {boq.undo && (
        <div role="status" className="sticky bottom-6 z-20 flex w-fit items-center gap-3 rounded-xl border border-line bg-raised py-2 pr-2 pl-4 text-sm shadow-float">
          {boq.undo.text}
          <button autoFocus className={textButton} onClick={() => dispatch({ type: 'undo' })}>Undo</button>
        </div>
      )}
    </div>
  )
}

const LATER: Record<Exclude<PageId, 'boq'>, { title: string; text: string }> = {
  plan: { title: 'Plan', text: 'Rooms, walls and openings will be entered here, and the BOQ quantities will come from them.' },
  progress: { title: 'Progress', text: 'Work done and money spent will be recorded here against the same BOQ lines.' },
  sharing: { title: 'Sharing', text: 'The private link for the homeowner will be created and turned off here.' },
  rates: { title: 'Rates', text: 'Your default rates for every project will live here, with their district, date and source.' },
}

export function LaterPage({ page }: { page: Exclude<PageId, 'boq'> }) {
  const { title, text } = LATER[page]
  return (
    <>
      <h1 className="text-title font-semibold">{title}</h1>
      <p className="mt-3 max-w-prose text-base text-muted">{text} This page isn’t part of the prototype yet.</p>
    </>
  )
}

export function NewProjectDialog({
  ref, onCreate,
}: {
  ref: Ref<HTMLDialogElement>
  onCreate: (name: string, district: string) => void
}) {
  const [missing, setMissing] = useState<{ name?: boolean; district?: boolean }>({})
  const field = (id: 'name' | 'district', label: string, error: string) => (
    <div>
      <label htmlFor={`new-${id}`} className="text-sm font-medium">{label}</label>
      <input
        id={`new-${id}`}
        name={id}
        autoComplete="off"
        aria-invalid={missing[id] ?? false}
        aria-describedby={missing[id] ? `new-${id}-error` : undefined}
        className={`mt-2 w-full rounded-lg border bg-surface px-3 py-2 ${missing[id] ? 'border-danger' : 'border-control'}`}
        onChange={() => setMissing((m) => ({ ...m, [id]: false }))}
      />
      {missing[id] && <p id={`new-${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )

  return (
    <dialog
      ref={ref}
      aria-labelledby="new-project-title"
      className="m-auto w-full max-w-md rounded-xl border border-line bg-raised p-6 text-ink shadow-float transition-[opacity,scale] duration-200 ease-out backdrop:bg-black/50 starting:open:opacity-0 motion-safe:starting:open:scale-95"
    >
      <form
        noValidate
        className="space-y-5"
        onReset={(e) => {
          setMissing({})
          e.currentTarget.closest('dialog')?.close()
        }}
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          const data = new FormData(form)
          const name = String(data.get('name')).trim()
          const district = String(data.get('district')).trim()
          if (!name || !district) {
            setMissing({ name: !name, district: !district })
            form.querySelector<HTMLInputElement>(name ? '#new-district' : '#new-name')?.focus()
            return
          }
          form.reset()
          onCreate(name, district)
        }}
      >
        <h2 id="new-project-title" className="text-xl font-semibold">New project</h2>
        {field('name', 'Project name', 'Give the project a name.')}
        {field('district', 'District', 'Enter the district. Rates will depend on it.')}
        <div className="flex justify-end gap-3 pt-2">
          <button type="reset" className={`${secondaryButton} py-2.5`}>Cancel</button>
          <button className={primaryButton}>Create project</button>
        </div>
      </form>
    </dialog>
  )
}
