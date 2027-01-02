// Run from frontend/: node src/routes/prototypes/-boq/model.check.ts
import { blankBoq, boqReducer, measureLine, measureRow, statusOf, totalsOf } from './model.ts'

function near(name: string, actual: number | null, expected: number) {
  if (actual === null || Math.abs(actual - expected) > 1e-6) throw new Error(`${name}: ${actual}, expected ${expected}`)
}
function same(name: string, actual: unknown, expected: unknown) {
  if (actual !== expected) throw new Error(`${name}: ${actual}, expected ${expected}`)
}

const row = (nos: number | null, l: number | null, b: number | null, h: number | null) => ({ id: 1, label: '', nos, l, b, h })
near('volume: 1 cubic foot', measureRow(row(1, 1, 1, 1), 'cum').quantity, 0.028316846592)
near('deduction is negative', measureRow(row(-2, 3, null, 7), 'sqm').quantity, -42 * 0.09290304)
near('blank number means 1', measureRow(row(null, 10, null, null), 'rm').quantity, 3.048)
same('missing size is a problem, not zero', measureRow(row(1, 10, 5, null), 'cum').quantity, null)
same('untouched row is not a problem', measureRow(row(null, null, null, null), 'cum').problem, null)

const sample = boqReducer(blankBoq, { type: 'loadSample' })
const wall = sample.lines.find((l) => l.description.startsWith('9 inch'))!
// 408 + 306 - 18.375 - 84.375 = 611.25 cubic feet
near('brick wall less openings', measureLine(wall).measured, 611.25 * 0.028316846592)
same('measured', statusOf(wall), 'Calculated')

const overridden = boqReducer(sample, { type: 'editLine', id: wall.id, patch: { typedQuantity: 20 } }).lines.find((l) => l.id === wall.id)!
same('override', statusOf(overridden), 'Overridden')
near('override keeps the measured value', measureLine(overridden).measured, 611.25 * 0.028316846592)
near('override is priced', measureLine(overridden).amount, 320000)
same('typed with no measurements', statusOf({ ...overridden, rows: [] }), 'Assumed')
same('excluded has no amount', measureLine({ ...overridden, excluded: true }).amount, null)

const base = { ...overridden, rows: [], typedQuantity: 1, rate: 1000 }
const totals = totalsOf({
  lines: [{ ...base, section: 'sub' }, { ...base, section: 'super' }, { ...base, section: 'finishing' }],
  settings: { sanitaryPercent: 8, electricalPercent: 10, waterTank: 500, vatPercent: 13 },
})
// 3000 + 80 + 100 + 500 = 3680, then 13% VAT
near('before VAT', totals.beforeVat, 3680)
near('grand total', totals.grand, 4158.4)

const deleted = boqReducer(sample, { type: 'deleteLine', id: wall.id })
same('undo restores', boqReducer(deleted, { type: 'undo' }).lines, sample.lines)
console.log('BOQ checks passed')
