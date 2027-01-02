import { blankBoq, boqReducer, type Action, type Boq, type Line } from '../-boq/model'

export type Project = { id: number; name: string; district: string; boq: Boq }

export type ProjectsAction =
  | { type: 'loadSample' }
  | { type: 'create'; id: number; name: string; district: string }
  | { type: 'open'; id: number }
  | { type: 'boq'; id: number; action: Action }

export const nextProjectId = (projects: Project[]) => Math.max(0, ...projects.map((p) => p.id)) + 1

export function projectsReducer(projects: Project[], action: ProjectsAction): Project[] {
  switch (action.type) {
    case 'loadSample':
      return sampleProjects()
    case 'create':
      // Newest first, and blank: a new BOQ never starts with someone else's numbers.
      return [{ id: action.id, name: action.name, district: action.district, boq: blankBoq }, ...projects]
    case 'open':
      // Most recently opened first.
      return [...projects.filter((p) => p.id === action.id), ...projects.filter((p) => p.id !== action.id)]
    case 'boq':
      return projects.map((p) => (p.id === action.id ? { ...p, boq: boqReducer(p.boq, action.action) } : p))
  }
}

// Invented projects. They share one sample BOQ, cut to different lengths, with a few gaps left in.
function sampleProjects(): Project[] {
  const full = boqReducer(blankBoq, { type: 'loadSample' })
  const project = (id: number, name: string, district: string, lineCount: number): Project => ({
    id, name, district, boq: lineCount === 0 ? blankBoq : { ...full, lines: full.lines.slice(0, lineCount) },
  })
  const withGap = (p: Project, index: number, change: (line: Line) => Partial<Line>): Project => ({
    ...p, boq: { ...p.boq, lines: p.boq.lines.map((l, i) => (i === index ? { ...l, ...change(l) } : l)) },
  })
  return [
    project(1, 'Two-storey house', 'Lalitpur', 10),
    withGap(project(2, 'Courtyard house', 'Bhaktapur', 7), 6, () => ({ rate: null, sampleRate: null })),
    withGap(project(3, 'Corner shop with flat above', 'Kathmandu', 8), 5, () => ({ rows: [], typedQuantity: null })),
    project(4, 'Hillside house', 'Kaski', 0),
    withGap(project(5, 'Three-storey family house with rooftop water tank', 'Chitwan', 9), 4, (l) => ({
      rows: l.rows.map((r, i) => (i === 1 ? { ...r, h: null } : r)),
    })),
    project(6, 'Single-storey house', 'Kavrepalanchok', 4),
  ]
}
