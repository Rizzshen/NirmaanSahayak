// Prototype only. shortcut: plain JS numbers, switch to numeric strings when this is saved in the database.

export const UNITS = ['cum', 'sqm', 'rm', 'nos', 'MT'] as const
export type Unit = (typeof UNITS)[number]

export const SECTIONS = [
  { id: 'sub', name: 'Sub structure' },
  { id: 'super', name: 'Super structure' },
  { id: 'finishing', name: 'Finishing works' },
] as const
export type SectionId = (typeof SECTIONS)[number]['id']

/** One measurement row. Lengths are in feet; a negative number of items is a deduction. */
export type Row = {
  id: number
  label: string
  nos: number | null
  l: number | null
  b: number | null
  h: number | null
}

export type Line = {
  id: number
  section: SectionId
  description: string
  unit: Unit
  rows: Row[]
  /** Typed by the engineer. Used instead of the measured quantity, which is kept. */
  typedQuantity: number | null
  rate: number | null
  /** The placeholder rate the line started with, kept when the rate is changed. */
  sampleRate: number | null
  excluded: boolean
}

export type Settings = {
  sanitaryPercent: number | null
  electricalPercent: number | null
  waterTank: number | null
  vatPercent: number | null
}

export type Boq = {
  lines: Line[]
  settings: Settings
  nextId: number
  /** The line or row that was just added, so its first field takes focus. */
  focusId: number | null
  /** What to restore. Cleared by the next edit, so undo never throws away newer work. */
  undo: { lines: Line[]; text: string } | null
}

const METRES_PER_FOOT = 0.3048

// How many of length, breadth and height each unit multiplies. MT is a weight, so none apply.
const DIMENSIONS: Record<Unit, number | null> = { cum: 3, sqm: 2, rm: 1, nos: 0, MT: null }

export const canMeasure = (unit: Unit) => DIMENSIONS[unit] !== null

export function measureRow(row: Row, unit: Unit): { quantity: number | null; problem: string | null } {
  const sizes = [row.l, row.b, row.h].filter((n) => n !== null)
  if (row.nos === null && sizes.length === 0) return { quantity: null, problem: null }
  const needed = DIMENSIONS[unit]
  if (needed === null) return { quantity: null, problem: `${unit} can't be worked out from sizes.` }
  if (sizes.length !== needed) {
    const problem =
      needed === 0
        ? 'nos needs only a number. Clear the sizes.'
        : `${unit} needs ${needed} ${needed === 1 ? 'size' : 'sizes'}. This row has ${sizes.length}.`
    return { quantity: null, problem }
  }
  const product = sizes.reduce((total, n) => total * n, row.nos ?? 1)
  return { quantity: product * METRES_PER_FOOT ** needed, problem: null }
}

export function measureLine(line: Line) {
  const results = line.rows.map((row) => measureRow(row, line.unit))
  const counted = results.flatMap((r) => (r.quantity === null ? [] : [r.quantity]))
  const measured = counted.length ? counted.reduce((a, b) => a + b, 0) : null
  const quantity = line.typedQuantity ?? measured
  return {
    measured,
    quantity,
    problems: results.filter((r) => r.problem).length,
    amount: line.excluded || quantity === null || line.rate === null ? null : quantity * line.rate,
  }
}

export type Status = 'Calculated' | 'Assumed' | 'Overridden' | 'Excluded'

export function statusOf(line: Line): Status | null {
  if (line.excluded) return 'Excluded'
  const { measured } = measureLine(line)
  if (line.typedQuantity !== null) return measured === null ? 'Assumed' : 'Overridden'
  return measured === null ? null : 'Calculated'
}

export function totalsOf({ lines, settings }: Pick<Boq, 'lines' | 'settings'>) {
  const stage = (id: SectionId) =>
    lines.filter((l) => l.section === id).reduce((sum, l) => sum + (measureLine(l).amount ?? 0), 0)
  const stages = { sub: stage('sub'), super: stage('super'), finishing: stage('finishing') }
  // Percentages are taken on the super structure only, as in the reference BOQ.
  const sanitary = (stages.super * (settings.sanitaryPercent ?? 0)) / 100
  const electrical = (stages.super * (settings.electricalPercent ?? 0)) / 100
  const beforeVat =
    stages.sub + stages.super + stages.finishing + sanitary + electrical + (settings.waterTank ?? 0)
  const vat = (beforeVat * (settings.vatPercent ?? 0)) / 100
  return { stages, sanitary, electrical, beforeVat, vat, grand: beforeVat + vat }
}

export const numberedLines = (lines: Line[]) =>
  SECTIONS.flatMap((section, s) =>
    lines
      .filter((l) => l.section === section.id)
      .map((line, i) => ({ line, number: `${s + 1}.${i + 1}` })),
  )

export const blankBoq: Boq = {
  lines: [],
  settings: { sanitaryPercent: 8, electricalPercent: 10, waterTank: null, vatPercent: 13 },
  nextId: 1,
  focusId: null,
  undo: null,
}

export type Action =
  | { type: 'loadSample' }
  | { type: 'addLine'; section: SectionId }
  | { type: 'editLine'; id: number; patch: Partial<Omit<Line, 'id' | 'rows'>> }
  | { type: 'deleteLine'; id: number }
  | { type: 'addRow'; id: number }
  | { type: 'editRow'; id: number; rowId: number; patch: Partial<Omit<Row, 'id'>> }
  | { type: 'deleteRow'; id: number; rowId: number }
  | { type: 'editSettings'; patch: Partial<Settings> }
  | { type: 'undo' }
  | { type: 'clearFocus' }

export function boqReducer(boq: Boq, action: Action): Boq {
  const next = { ...boq, focusId: null, undo: null }
  const withLine = (id: number, change: (line: Line) => Line) =>
    boq.lines.map((l) => (l.id === id ? change(l) : l))

  switch (action.type) {
    case 'loadSample':
      return sampleBoq()
    case 'addLine':
      return {
        ...next,
        lines: [
          ...boq.lines,
          {
            id: boq.nextId, section: action.section, description: '', unit: 'cum', rows: [],
            typedQuantity: null, rate: null, sampleRate: null, excluded: false,
          },
        ],
        nextId: boq.nextId + 1,
        focusId: boq.nextId,
      }
    case 'editLine':
      return { ...next, lines: withLine(action.id, (l) => ({ ...l, ...action.patch })) }
    case 'deleteLine':
      return {
        ...next,
        lines: boq.lines.filter((l) => l.id !== action.id),
        undo: { lines: boq.lines, text: 'Line deleted' },
      }
    case 'addRow':
      return {
        ...next,
        lines: withLine(action.id, (l) => ({
          ...l,
          rows: [...l.rows, { id: boq.nextId, label: '', nos: null, l: null, b: null, h: null }],
        })),
        nextId: boq.nextId + 1,
        focusId: boq.nextId,
      }
    case 'editRow':
      return {
        ...next,
        lines: withLine(action.id, (l) => ({
          ...l,
          rows: l.rows.map((r) => (r.id === action.rowId ? { ...r, ...action.patch } : r)),
        })),
      }
    case 'deleteRow':
      return {
        ...next,
        lines: withLine(action.id, (l) => ({ ...l, rows: l.rows.filter((r) => r.id !== action.rowId) })),
        undo: { lines: boq.lines, text: 'Measurement deleted' },
      }
    case 'editSettings':
      return { ...next, settings: { ...boq.settings, ...action.patch } }
    case 'undo':
      return boq.undo ? { ...next, lines: boq.undo.lines } : boq
    case 'clearFocus':
      return { ...boq, focusId: null }
  }
}

type SampleRow = [label: string, nos: number, l: number | null, b: number | null, h: number | null]

// An invented house. Rates are round placeholders, not DUDBC or market rates.
function sampleBoq(): Boq {
  let id = 1
  const line = (
    section: SectionId, description: string, unit: Unit, rate: number,
    rows: SampleRow[], extra: Partial<Line> = {},
  ): Line => ({
    id: id++, section, description, unit, rate, sampleRate: rate, typedQuantity: null, excluded: false,
    rows: rows.map(([label, nos, l, b, h]) => ({ id: id++, label, nos, l, b, h })),
    ...extra,
  })
  const lines = [
    line('sub', 'Earthwork excavation in ordinary soil for column footings, including disposal within the site', 'cum', 1000, [
      ['Column footings', 9, 5, 5, 5],
    ]),
    line('sub', 'Plain cement concrete 1:3:6 below footings', 'cum', 12000, [['Below footings', 9, 5, 5, 0.25]]),
    line('sub', 'Reinforced concrete M20 in column footings, excluding steel and formwork', 'cum', 15000, [
      ['Footing base', 9, 4.5, 4.5, 1],
    ]),
    line('sub', 'Steel reinforcement in foundation, cut, bent and placed', 'MT', 120000, [], { typedQuantity: 0.9 }),
    line('super', '9 inch brick wall in cement mortar 1:6, ground floor', 'cum', 16000, [
      ['Front and back walls', 2, 32, 0.75, 8.5],
      ['Side walls', 2, 24, 0.75, 8.5],
      ['Less main door', -1, 3.5, 0.75, 7],
      ['Less windows', -5, 5, 0.75, 4.5],
    ]),
    line('super', '4.5 inch brick partition wall in cement mortar 1:4', 'sqm', 2000, [
      ['Bedroom partition', 1, 14, null, 9],
      ['Kitchen partition', 1, 11, null, 9],
      ['Less inside doors', -2, 3, null, 7],
    ], { typedQuantity: 18 }),
    line('super', 'Reinforced concrete M20 in floor slab, excluding steel and formwork', 'cum', 15000, [
      ['Ground floor slab', 1, 34, 26, 0.42],
      ['Less stair opening', -1, 12, 7, 0.42],
    ]),
    line('finishing', 'Cement plaster 1:4 on walls, 12.5 mm thick', 'sqm', 500, [
      ['Front and back walls, both faces', 4, 32, null, 8.5],
      ['Side walls, both faces', 4, 24, null, 8.5],
      ['Less main door', -1, 3.5, null, 7],
      ['Less windows', -5, 5, null, 4.5],
    ]),
    line('finishing', 'Vitrified floor tile, 600 × 600 mm, laid on cement mortar', 'sqm', 2000, [
      ['Living room', 1, 16, 14, null],
      ['Bedrooms', 2, 12, 11, null],
      ['Kitchen', 1, 11, 9, null],
    ]),
    line('finishing', 'Aluminium doors and windows, including glass and fittings', 'sqm', 8000, [
      ['Windows', 5, 5, null, 4.5],
    ], { excluded: true }),
  ]
  return { ...blankBoq, lines, nextId: id, settings: { ...blankBoq.settings, waterTank: 100000 } }
}
