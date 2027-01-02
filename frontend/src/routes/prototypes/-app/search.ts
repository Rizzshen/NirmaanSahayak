import { PROJECT_PAGES, type PageId } from './nav'

export type Search = { v: number; project?: number; page?: PageId; line?: number }

/** Both prototype pages have four variants. */
export function validateSearch(search: Record<string, unknown>): Search {
  const page = [...PROJECT_PAGES.map(({ id }) => id), 'rates' as const].find((id) => id === search.page)
  return {
    v: [1, 2, 3, 4].includes(Number(search.v)) ? Number(search.v) : 1,
    ...(Number(search.project) > 0 && { project: Number(search.project) }),
    ...(page && { page }),
    ...(Number(search.line) > 0 && { line: Number(search.line) }),
  }
}
