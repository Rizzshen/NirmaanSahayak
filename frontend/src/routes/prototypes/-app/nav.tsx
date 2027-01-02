import { Link } from '@tanstack/react-router'
import { Fragment, useRef, useState, type ReactNode } from 'react'

import { ThemeSwitch, entrance, type PageProps } from '../-boq/page'
import { textButton } from '../-boq/parts'
import type { Project } from './projects'

export const PROJECT_PAGES = [
  { id: 'plan', name: 'Plan' },
  { id: 'boq', name: 'BOQ' },
  { id: 'progress', name: 'Progress' },
  { id: 'sharing', name: 'Sharing' },
] as const
export type PageId = (typeof PROJECT_PAGES)[number]['id'] | 'rates'

export type NavProps = Pick<PageProps, 'theme' | 'onTheme'> & {
  projects: Project[]
  project: Project | undefined
  onNewProject: () => void
}

type Target = { project?: number; page?: PageId; line?: number }

/** A link within the prototype that keeps the chosen variant. */
export function AppLink({ target, className, children }: { target: Target; className?: string; children: ReactNode }) {
  return (
    <Link to="." search={({ v = 1 }) => ({ v, ...target })} activeOptions={{ exact: true }} resetScroll={false} className={className}>
      {children}
    </Link>
  )
}

const itemBase =
  'rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-ink data-[status=active]:bg-page data-[status=active]:text-brand-text'
const item = `block ${itemBase}`
const railItem =
  'block w-full rounded-lg py-2 text-center text-xs font-medium text-muted hover:text-ink data-[status=active]:bg-page data-[status=active]:text-brand-text'
const sidebar = 'sticky top-0 flex h-screen shrink-0 flex-col border-r border-line bg-sunken'

function Logo({ theme }: Pick<NavProps, 'theme'>) {
  return (
    <AppLink target={{}} className="block rounded-lg">
      <img src={theme === 'dark' ? '/brand/logo-on-dark.svg' : '/brand/logo.svg'} alt="Nirmaan Sahayak, all projects" className="h-9" />
    </AppLink>
  )
}

function ProjectPages({ project, className = '' }: { project: Project; className?: string }) {
  return (
    <ul className={`space-y-1 ${className}`}>
      {PROJECT_PAGES.map(({ id, name }) => (
        <li key={id}><AppLink target={{ project: project.id, page: id }} className={item}>{name}</AppLink></li>
      ))}
    </ul>
  )
}

function ProjectName({ project }: { project: Project }) {
  return (
    <div className="px-3">
      <p className="line-clamp-3 text-sm font-semibold wrap-break-word">{project.name}</p>
      <p className="mt-0.5 text-sm wrap-break-word text-muted">{project.district}</p>
    </div>
  )
}

/** One nav. Opening a project replaces the app's pages with the project's. */
export function SwapNav({ project, theme, onTheme }: NavProps) {
  return (
    <div className={`${sidebar} w-52 p-4`}>
      <Logo theme={theme} />
      {project ? (
        <nav key="project" aria-label="Project" className={`${entrance} mt-8 min-h-0 flex-1 overflow-y-auto`}>
          <AppLink target={{}} className={item}><span aria-hidden="true">← </span>All projects</AppLink>
          <div className="mt-4 border-t border-line pt-5"><ProjectName project={project} /></div>
          <ProjectPages project={project} className="mt-4" />
        </nav>
      ) : (
        <nav key="app" aria-label="Main" className={`${entrance} mt-8 flex-1`}>
          <ul className="space-y-1">
            <li><AppLink target={{}} className={item}>Projects</AppLink></li>
            <li><AppLink target={{ page: 'rates' }} className={item}>Rates</AppLink></li>
          </ul>
        </nav>
      )}
      <div className="w-fit pt-4"><ThemeSwitch theme={theme} onTheme={onTheme} /></div>
    </div>
  )
}

const ICONS = {
  projects: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  rates: 'M4 4h7l9 9-7 7-9-9zM8 8h.01',
  plan: 'M4 4h16v16H4zM4 12h7M11 4v10M15 20v-6h5',
  boq: 'M4 5h16M4 10h16M4 15h9M4 20h9M18 14v6M15 17h6',
  progress: 'M4 20V4M4 20h16M8 16l4-5 3 3 5-7',
  sharing: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  theme: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18',
  collapse: 'M4 4h16v16H4zM9 4v16M16 9l-3 3 3 3',
  expand: 'M4 4h16v16H4zM9 4v16M13 9l3 3-3 3',
  switch: 'M8 9l4-4 4 4M8 15l4 4 4-4',
}

function Icon({ name, className = 'mx-auto' }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} size-5 shrink-0`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  )
}

/** Two navs side by side: the app's stays put, and the project's appears next to it. */
export function TwoNavs({ project, theme, onTheme }: NavProps) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <>
      <div className={`${sidebar} w-18 px-1.5 py-4`}>
        <AppLink target={{}} className="mx-auto block rounded-lg">
          <img src="/brand/app-icon.svg" alt="Nirmaan Sahayak, all projects" className="size-10" />
        </AppLink>
        <nav aria-label="Main" className="mt-8 flex-1">
          <ul className="space-y-1">
            <li>
              <AppLink target={{}} className={`${railItem} ${project ? 'text-ink' : ''}`}>
                <Icon name="projects" />
                Projects
              </AppLink>
            </li>
            <li>
              <AppLink target={{ page: 'rates' }} className={railItem}>
                <Icon name="rates" />
                Rates
              </AppLink>
            </li>
          </ul>
        </nav>
        <button aria-label={`Use ${nextTheme} mode`} className={railItem} onClick={() => onTheme(nextTheme)}>
          <Icon name="theme" />
          {theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>
      {project && (
        <div className="sticky top-0 h-screen w-36 shrink-0 overflow-y-auto border-r border-line px-2 py-6 min-[1360px]:w-44">
          <nav aria-label="Project" className={entrance}>
            <ProjectName project={project} />
            <ProjectPages project={project} className="mt-6 [&_a]:data-[status=active]:bg-sunken" />
          </nav>
        </div>
      )}
    </>
  )
}

/** One nav that lists every project, with the open project's pages under its name. */
export function TreeNav({ projects, project, theme, onTheme, onNewProject }: NavProps) {
  return (
    <div className={`${sidebar} w-56 p-4`}>
      <Logo theme={theme} />
      <nav aria-label="Main" className="mt-8 flex min-h-0 flex-1 flex-col">
        <ul className="space-y-1">
          <li><AppLink target={{ page: 'rates' }} className={item}>Rates</AppLink></li>
          <li><AppLink target={{}} className={item}>Projects</AppLink></li>
        </ul>
        <ul className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto border-t border-line pt-3">
          {projects.map((p) => (
            <li key={p.id}>
              {p.id === project?.id ? (
                <>
                  <p className="px-3 pt-2 pb-1 text-sm font-semibold wrap-break-word">{p.name}</p>
                  <ProjectPages project={p} className={`${entrance} mb-3 ml-3 border-l border-line pl-2`} />
                </>
              ) : (
                <AppLink target={{ project: p.id, page: 'boq' }} className={`${item} truncate`}>{p.name}</AppLink>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <button className={`${textButton} mt-3 w-fit`} onClick={onNewProject}>New project</button>
      <div className="w-fit pt-3"><ThemeSwitch theme={theme} onTheme={onTheme} /></div>
    </div>
  )
}

/** One nav where nothing is replaced: app pages, then the open project, whose name switches projects. */
export function SwitcherNav({ projects, project, theme, onTheme, onNewProject }: NavProps) {
  // Small laptops start slim, so the BOQ table has room.
  const [slim, setSlim] = useState(() => window.innerWidth < 1360)
  const switcher = useRef<HTMLDivElement>(null)
  const closeSwitcher = () => switcher.current?.hidePopover()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  const row = slim ? railItem : `${itemBase} flex w-full items-center gap-3`
  const icon = (name: keyof typeof ICONS) => <Icon name={name} className={slim ? 'mx-auto' : ''} />
  const link = (name: keyof typeof ICONS, text: string, target: Target) => (
    <li><AppLink target={target} className={row}>{icon(name)}{text}</AppLink></li>
  )

  return (
    <div className={`${sidebar} ${slim ? 'w-18 px-1.5' : 'w-56 px-4'} py-4`}>
      {slim ? (
        <AppLink target={{}} className="mx-auto block rounded-lg">
          <img src="/brand/app-icon.svg" alt="Nirmaan Sahayak, all projects" className="size-9" />
        </AppLink>
      ) : (
        <Logo theme={theme} />
      )}

      <nav aria-label="Main" className="mt-8 min-h-0 flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {link('projects', 'Projects', {})}
          {link('rates', 'Rates', { page: 'rates' })}
        </ul>

        {project && (
          <div key={project.id} className={`${entrance} mt-4 border-t border-line pt-4`}>
            <button
              popoverTarget="project-switcher"
              aria-label={`${project.name}, ${project.district}. Switch project`}
              className={slim ? railItem : 'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-page'}
            >
              {slim ? (
                <>{icon('switch')}Switch</>
              ) : (
                <>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="line-clamp-2 font-semibold wrap-break-word">{project.name}</span>
                    <span className="block truncate text-muted">{project.district}</span>
                  </span>
                  <Icon name="switch" className="text-muted" />
                </>
              )}
            </button>
            <ul className="mt-2 space-y-1">
              {PROJECT_PAGES.map(({ id, name }) => <Fragment key={id}>{link(id, name, { project: project.id, page: id })}</Fragment>)}
            </ul>

            <div
              ref={switcher}
              id="project-switcher"
              popover="auto"
              className={`fixed top-44 ${slim ? 'left-20' : 'left-58'} m-0 w-80 origin-top-left rounded-xl border border-line bg-raised p-2 text-ink shadow-float transition-[opacity,scale] duration-200 ease-out starting:open:opacity-0 motion-safe:starting:open:scale-95`}
            >
              <p className="px-3 pt-2 pb-1 text-sm text-muted">Switch to</p>
              <ul className="max-h-72 overflow-y-auto">
                {projects.filter((p) => p.id !== project.id).map((p) => (
                  <li key={p.id} onClick={closeSwitcher}>
                    <AppLink target={{ project: p.id, page: 'boq' }} className="block rounded-lg px-3 py-2 text-sm hover:bg-sunken">
                      <span className="block font-medium wrap-break-word">{p.name}</span>
                      <span className="text-muted">{p.district}</span>
                    </AppLink>
                  </li>
                ))}
              </ul>
              <div className="mt-1 border-t border-line pt-1">
                <button
                  className={`${textButton} w-full px-3 py-2 text-left`}
                  onClick={() => {
                    closeSwitcher()
                    onNewProject()
                  }}
                >
                  New project
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      <div className="mt-4 space-y-1">
        <button aria-label={`Use ${nextTheme} mode`} className={row} onClick={() => onTheme(nextTheme)}>
          {icon('theme')}{theme === 'dark' ? 'Dark' : 'Light'}
        </button>
        <button aria-expanded={!slim} aria-label={slim ? 'Expand menu' : 'Collapse menu'} className={row} onClick={() => setSlim(!slim)}>
          {icon(slim ? 'expand' : 'collapse')}{slim ? 'Expand' : 'Collapse'}
        </button>
      </div>
    </div>
  )
}
