// Throwaway prototype: what an engineer sees after logging in. Delete once one is chosen.
import { createFileRoute } from '@tanstack/react-router'

import { ChecklistHome, PreviewHome, ResumeHome } from './-app/homes'
import { SwitcherNav } from './-app/nav'
import { ListHome } from './-app/pages'
import { validateSearch } from './-app/search'
import { Shell } from './-app/shell'

const VARIANTS = [
  { name: 'Resume', Nav: SwitcherNav, Home: ResumeHome },
  { name: 'Checklist', Nav: SwitcherNav, Home: ChecklistHome },
  { name: 'Preview', Nav: SwitcherNav, Home: PreviewHome },
  { name: 'List', Nav: SwitcherNav, Home: ListHome },
]

export const Route = createFileRoute('/prototypes/home')({ validateSearch, component: Prototype })

function Prototype() {
  const navigate = Route.useNavigate()
  return (
    <Shell
      variants={VARIANTS}
      search={Route.useSearch()}
      onSearch={(search, replace) => navigate({ search, replace, resetScroll: false })}
    />
  )
}
