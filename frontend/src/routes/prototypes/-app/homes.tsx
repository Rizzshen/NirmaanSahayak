import { useState } from 'react'

import { SECTIONS, totalsOf } from '../-boq/model'
import { GrandTotal } from '../-boq/page'
import { money, primaryButton } from '../-boq/parts'
import { checksOf, type Check } from './checks'
import { AppLink } from './nav'
import { HomeHeading, ProjectSearch, ProjectTable, boqSize, grandTotal, type HomeProps } from './pages'
import type { Project } from './projects'

const openLink = `${primaryButton} inline-block`

function CheckRow({ check, project, showProject = false }: { check: Check; project: Project; showProject?: boolean }) {
  const { line, number, kind, reason } = check
  return (
    <li className="relative flex gap-4 border-b border-line px-3 py-4 text-sm hover:bg-sunken">
      <span className="w-8 shrink-0 font-numeric text-muted tabular-nums">{number}</span>
      <span className="min-w-0 flex-1">
        <AppLink target={{ project: project.id, page: 'boq', line: line.id }} className="font-medium wrap-break-word after:absolute after:inset-0">
          {line.description || 'New line'}
        </AppLink>
        {showProject && <span className="mt-0.5 block wrap-break-word text-muted">{project.name}</span>}
      </span>
      <span className={`w-44 shrink-0 text-right font-medium ${kind === 'fix' ? 'text-danger' : 'text-warning'}`}>{reason}</span>
    </li>
  )
}

/** The project opened last comes first, with one button to carry on. */
export function ResumeHome({ projects, onNewProject }: HomeProps) {
  const [last, ...others] = projects
  const checks = checksOf(last.boq)
  const blank = last.boq.lines.length === 0

  return (
    <>
      <HomeHeading onNewProject={onNewProject} quiet />
      <section aria-labelledby="resume-name" className="mt-12">
        <p className="text-sm text-muted">Carry on with</p>
        <div className="mt-2 flex items-end justify-between gap-10">
          <div className="min-w-0">
            <h2 id="resume-name" className="text-4xl leading-tight font-semibold tracking-tight text-balance wrap-break-word">{last.name}</h2>
            <p className="mt-2 text-base text-muted">{last.district}</p>
          </div>
          {!blank && <div className="shrink-0 text-right"><GrandTotal boq={last.boq} /></div>}
        </div>
        {checks.length > 0 && (
          <ul aria-label="Lines to check" className="mt-8 border-t border-line">
            {checks.slice(0, 3).map((check) => <CheckRow key={check.line.id} check={check} project={last} />)}
          </ul>
        )}
        {checks.length > 3 && <p className="mt-3 px-3 text-sm text-muted">And {checks.length - 3} more in the BOQ.</p>}
        <div className="mt-8">
          <AppLink target={{ project: last.id, page: 'boq' }} className={openLink}>{blank ? 'Start the BOQ' : 'Open the BOQ'}</AppLink>
        </div>
      </section>
      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-semibold">Other projects</h2>
          <ProjectSearch projects={others}>{(shown) => <ProjectTable projects={shown} />}</ProjectSearch>
        </section>
      )}
    </>
  )
}

/** What still needs work across every BOQ, each item opening at its line. */
export function ChecklistHome({ projects, onNewProject }: HomeProps) {
  const all = projects.flatMap((project) => checksOf(project.boq).map((check) => ({ project, check })))
  const group = (kind: Check['kind'], title: string, text: string, done: string) => {
    const items = all.filter(({ check }) => check.kind === kind)
    return (
      <section>
        <h2 className="text-xl font-semibold">
          {title} <span className="font-numeric font-normal text-muted tabular-nums">{items.length}</span>
        </h2>
        <p className="mt-1 text-sm text-muted">{items.length === 0 ? done : text}</p>
        {items.length > 0 && (
          <ul className="mt-4 border-t border-line">
            {items.map(({ project, check }) => <CheckRow key={`${project.id}-${check.line.id}`} check={check} project={project} showProject />)}
          </ul>
        )}
      </section>
    )
  }

  return (
    <>
      <HomeHeading onNewProject={onNewProject} />
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
        <div className="space-y-12">
          {group('fix', 'To fix', 'These lines are missing something, so their BOQ totals are too low or wrong.', 'Nothing is missing. Every line has a quantity and a rate.')}
          {group('confirm', 'To confirm', 'These quantities were typed in with no measurements behind them.', 'No assumed quantities.')}
        </div>
        <section>
          <h2 className="text-xl font-semibold">Your projects</h2>
          <ul className="mt-4 border-t border-line">
            {projects.map((p) => (
              <li key={p.id} className="relative flex justify-between gap-4 border-b border-line px-3 py-3 text-sm hover:bg-sunken">
                <span className="min-w-0">
                  <AppLink target={{ project: p.id, page: 'boq' }} className="font-medium wrap-break-word after:absolute after:inset-0">{p.name}</AppLink>
                  <span className="block text-muted">{p.district}</span>
                </span>
                <span className="shrink-0 font-numeric tabular-nums">{p.boq.lines.length === 0 ? 'Blank' : grandTotal(p)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

/** Pick a project on the left, see its totals on the right before opening it. */
export function PreviewHome({ projects, onNewProject }: HomeProps) {
  const [selectedId, setSelectedId] = useState(projects[0].id)
  const selected = projects.find((p) => p.id === selectedId) ?? projects[0]
  const { boq } = selected
  const blank = boq.lines.length === 0
  const totals = totalsOf(boq)
  const checks = checksOf(boq)
  const toFix = checks.filter(({ kind }) => kind === 'fix').length
  const toConfirm = checks.length - toFix
  const row = 'flex justify-between gap-4 border-t border-line py-3'
  const amounts: [string, number][] = [
    ...SECTIONS.map(({ id, name }): [string, number] => [name, totals.stages[id]]),
    ['Sanitary, electrical and water tank', totals.sanitary + totals.electrical + (boq.settings.waterTank ?? 0)],
    ['VAT', totals.vat],
  ]

  return (
    <>
      <HomeHeading onNewProject={onNewProject} quiet />
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)_24rem] items-start gap-10">
        <div>
          <ProjectSearch projects={projects}>
            {(shown) => (
              <ul className="mt-6 border-t border-line">
                {shown.map((p) => (
                  <li key={p.id} className="border-b border-line">
                    <button
                      aria-pressed={p.id === selected.id}
                      className={`flex w-full items-center justify-between gap-6 px-4 py-4 text-left text-sm hover:bg-sunken ${p.id === selected.id ? 'bg-sunken' : ''}`}
                      onClick={() => setSelectedId(p.id)}
                    >
                      <span className="min-w-0">
                        <span className="block font-medium wrap-break-word">{p.name}</span>
                        <span className="text-muted">{p.district}</span>
                      </span>
                      <span className="shrink-0 text-muted">{boqSize(p)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </ProjectSearch>
        </div>
        <section aria-label={`Preview of ${selected.name}`} className="sticky top-8">
          <div className="px-4">
            <h2 className="text-xl font-semibold wrap-break-word">{selected.name}</h2>
            <p className="mt-1 mb-5 text-sm text-muted">{selected.district}</p>
            {blank ? (
              <p className="border-t border-line py-6 text-sm text-muted">This BOQ is blank. Open it to add the first line.</p>
            ) : (
              <>
                <dl className="text-sm">
                  {amounts.map(([name, amount]) => (
                    <div key={name} className={row}><dt>{name}</dt><dd className="font-numeric tabular-nums">{money(amount)}</dd></div>
                  ))}
                </dl>
                {checks.length > 0 && (
                  <p className="flex gap-4 border-t border-line py-3 text-sm font-medium">
                    {toFix > 0 && <span className="text-danger">{toFix} to fix</span>}
                    {toConfirm > 0 && <span className="text-warning">{toConfirm} to confirm</span>}
                  </p>
                )}
              </>
            )}
          </div>
          {!blank && <div className="on-burgundy rounded-xl bg-surface px-4 py-4 text-right text-ink"><GrandTotal boq={boq} /></div>}
          <AppLink target={{ project: selected.id, page: 'boq' }} className={`${openLink} mt-4 w-full text-center`}>
            {blank ? 'Start the BOQ' : 'Open the BOQ'}
          </AppLink>
        </section>
      </div>
    </>
  )
}
