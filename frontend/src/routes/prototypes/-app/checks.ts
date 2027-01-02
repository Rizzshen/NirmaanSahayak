import { measureLine, numberedLines, statusOf, type Boq, type Line } from '../-boq/model.ts'

export type Check = {
  line: Line
  number: string
  /** 'fix': the total is wrong until this is done. 'confirm': counted, but not backed by measurements. */
  kind: 'fix' | 'confirm'
  reason: string
}

/** What still needs the engineer's attention in a BOQ. Lines left out on purpose are not listed. */
export function checksOf(boq: Boq): Check[] {
  return numberedLines(boq.lines).flatMap(({ line, number }): Check[] => {
    if (line.excluded) return []
    const { quantity, problems } = measureLine(line)
    const missing = [
      quantity === null && 'no quantity',
      line.rate === null && 'no rate',
      problems > 0 && `${problems} incomplete ${problems === 1 ? 'measurement' : 'measurements'}`,
    ].filter((reason) => reason !== false)
    if (missing.length > 0) {
      const text = missing.join(', ')
      return [{ line, number, kind: 'fix', reason: text[0].toUpperCase() + text.slice(1) }]
    }
    return statusOf(line) === 'Assumed' ? [{ line, number, kind: 'confirm', reason: 'Assumed quantity' }] : []
  })
}
