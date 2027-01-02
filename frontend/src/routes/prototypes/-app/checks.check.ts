// Run from frontend/: node src/routes/prototypes/-app/checks.check.ts
import { blankBoq, boqReducer, type Line } from '../-boq/model.ts'
import { checksOf } from './checks.ts'

const boq = boqReducer(blankBoq, { type: 'loadSample' })
const wall = boq.lines.find((l) => l.description.startsWith('9 inch'))!
const reasons = (patch: Partial<Line>) =>
  checksOf({ ...boq, lines: [{ ...wall, ...patch }] }).map((c) => `${c.kind}: ${c.reason}`).join('; ')
const same = (name: string, actual: string, expected: string) => {
  if (actual !== expected) throw new Error(`${name}: "${actual}", expected "${expected}"`)
}

same('finished line', reasons({}), '')
same('no rate', reasons({ rate: null }), 'fix: No rate')
same('nothing entered', reasons({ rate: null, rows: [] }), 'fix: No quantity, no rate')
same('incomplete row', reasons({ rows: [...wall.rows, { ...wall.rows[0], h: null }] }), 'fix: 1 incomplete measurement')
same('assumed', reasons({ rows: [], typedQuantity: 5 }), 'confirm: Assumed quantity')
same('excluded is deliberate', reasons({ rate: null, excluded: true }), '')
same('sample BOQ', checksOf(boq).map((c) => c.number).join(), '1.4')
console.log('Home page checks passed')
