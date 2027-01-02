// Throwaway prototype: four side navs around the same pages. Delete once one is chosen.
import { createFileRoute } from '@tanstack/react-router'

import { SwapNav, SwitcherNav, TreeNav, TwoNavs } from './-app/nav'
import { ListHome } from './-app/pages'
import { validateSearch } from './-app/search'
import { Shell } from './-app/shell'

const VARIANTS = [
  { name: 'Swap', Nav: SwapNav, Home: ListHome },
  { name: 'Two navs', Nav: TwoNavs, Home: ListHome },
  { name: 'Tree', Nav: TreeNav, Home: ListHome },
  { name: 'Switcher', Nav: SwitcherNav, Home: ListHome },
]

export const Route = createFileRoute('/prototypes/app')({ validateSearch, component: Prototype })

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
