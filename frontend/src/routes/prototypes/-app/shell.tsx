import { useEffect, useLayoutEffect, useReducer, useRef, useState, type ComponentType } from 'react'

import type { Theme } from '../-boq/page'
import { Picker } from '../-boq/picker'
import '../-boq/palettes.css'
import type { NavProps, PageId } from './nav'
import { BoqPage, LaterPage, NewProjectDialog, NoProjects, type HomeProps } from './pages'
import { nextProjectId, projectsReducer } from './projects'
import type { Search } from './search'

const THEME_KEY = 'prototype-theme'

/** The saved choice, or the device setting until one is made. */
function initialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function Shell({
  variants, search, onSearch,
}: {
  variants: { name: string; Nav: ComponentType<NavProps>; Home: ComponentType<HomeProps> }[]
  search: Search
  onSearch: (search: Search, replace: boolean) => void
}) {
  const { v, project: projectId, line } = search
  const page: PageId = search.page ?? 'boq'
  const [projects, dispatch] = useReducer(projectsReducer, [])
  const [theme, setTheme] = useState(initialTheme)
  const [replays, setReplays] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const { Nav, Home } = variants[v - 1]
  const project = projects.find((p) => p.id === projectId)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    return () => {
      delete root.dataset.theme
    }
  }, [theme])

  // A new page starts at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [projectId, page])

  useEffect(() => {
    if (projectId !== undefined) dispatch({ type: 'open', id: projectId })
  }, [projectId])

  // The line has been opened by now. Without it, the address matches the nav's BOQ link again.
  useEffect(() => {
    if (line !== undefined) onSearch({ v, project: projectId, page }, true)
  }, [line, onSearch, v, projectId, page])

  const openDialog = () => dialog.current?.showModal()

  return (
    <div className="palette-ledger flex min-h-screen min-w-5xl bg-page text-ink">
      <Nav
        key={`${v}-${replays}`}
        projects={projects}
        project={project}
        theme={theme}
        onTheme={(next) => {
          localStorage.setItem(THEME_KEY, next)
          setTheme(next)
        }}
        onNewProject={openDialog}
      />
      <main className="min-w-0 flex-1 px-6 pt-8 pb-32 2xl:px-10">
        <div className="mx-auto max-w-360">
          {page !== 'boq' ? (
            <LaterPage page={page} />
          ) : project ? (
            <BoqPage
              key={project.id}
              boq={project.boq}
              initialLineId={line}
              dispatch={(action) => dispatch({ type: 'boq', id: project.id, action })}
            />
          ) : projects.length === 0 ? (
            <NoProjects onNewProject={openDialog} onLoadSample={() => dispatch({ type: 'loadSample' })} />
          ) : (
            <Home key={v} projects={projects} onNewProject={openDialog} />
          )}
        </div>
      </main>

      <NewProjectDialog
        ref={dialog}
        onCreate={(name, district) => {
          const id = nextProjectId(projects)
          dispatch({ type: 'create', id, name, district })
          onSearch({ v, project: id, page: 'boq' }, false)
        }}
      />

      <Picker
        names={variants.map(({ name }) => name)}
        current={v - 1}
        onSelect={(i) => onSearch({ ...search, v: i + 1 }, true)}
        onReplay={() => setReplays((n) => n + 1)}
      />
    </div>
  )
}
