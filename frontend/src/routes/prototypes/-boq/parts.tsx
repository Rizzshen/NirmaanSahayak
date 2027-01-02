import { useId, useState, type Dispatch } from 'react'

import {
  SECTIONS, UNITS, canMeasure, measureLine, measureRow, numberedLines, statusOf, totalsOf,
  type Action, type Boq, type Line, type Row, type SectionId, type Settings, type Unit,
} from './model'

export type VariantProps = { boq: Boq; dispatch: Dispatch<Action> }

const twoDecimals = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const plain = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 })
export const money = (n: number) => twoDecimals.format(n).replace('-', '−')
const short = (n: number) => plain.format(n).replace('-', '−')

const pressable = 'transition-[scale,background-color,border-color] duration-160 ease-out active:scale-[0.97]'
export const primaryButton = `${pressable} rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover`
export const secondaryButton = `${pressable} rounded-lg border border-control px-4 text-sm font-semibold hover:bg-sunken`
export const textButton = `${pressable} rounded-lg px-2 py-1 text-sm font-medium text-brand-text hover:bg-sunken`
const number = 'font-numeric tabular-nums text-right'

function NumberField({
  value, onChange, label, format = short, allowNegative = false, quiet = false, placeholder,
}: {
  value: number | null
  onChange: (value: number | null) => void
  label: string
  format?: (n: number) => string
  allowNegative?: boolean
  quiet?: boolean
  placeholder?: string
}) {
  // What is being typed. Kept after leaving the field if it isn't a number, so nothing is lost.
  const [draft, setDraft] = useState<string | null>(null)
  const errorId = useId()

  const parse = (text: string) => {
    const clean = text.replaceAll(',', '').replace('−', '-').trim()
    if (clean === '') return null
    return (allowNegative ? /^-?(\d+\.?\d*|\.\d+)$/ : /^(\d+\.?\d*|\.\d+)$/).test(clean) ? Number(clean) : undefined
  }
  const invalid = draft !== null && parse(draft) === undefined

  return (
    <span className="block">
      <input
        aria-label={label}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        inputMode={allowNegative ? 'text' : 'decimal'}
        autoComplete="off"
        placeholder={placeholder}
        className={`${number} w-full rounded-lg border px-2 py-1.5 placeholder:text-muted ${quiet ? 'bg-transparent' : 'bg-surface'} ${
          invalid ? 'border-danger' : quiet ? 'border-transparent hover:border-control focus:border-control' : 'border-control'
        }`}
        value={draft ?? (value === null ? '' : format(value))}
        onFocus={(e) => {
          if (draft === null) setDraft(value === null ? '' : String(Number(value.toFixed(3))))
          const input = e.currentTarget
          // Only if still focused: select() takes focus back in some browsers.
          requestAnimationFrame(() => document.activeElement === input && input.select())
        }}
        onChange={(e) => {
          setDraft(e.target.value)
          const parsed = parse(e.target.value)
          if (parsed !== undefined) onChange(parsed)
        }}
        onBlur={() => {
          if (!invalid) setDraft(null)
        }}
      />
      {invalid && (
        <span id={errorId} className="mt-1 block text-right text-xs text-danger">
          {allowNegative ? 'Numbers only' : 'Use a positive number'}
        </span>
      )}
    </span>
  )
}

function StatusLabel({ line }: { line: Line }) {
  const status = statusOf(line)
  if (status === null || status === 'Calculated') return null
  const tone = { Assumed: 'text-warning', Overridden: 'text-ink', Excluded: 'text-muted' }[status]
  return <span className={`px-2 text-xs font-medium ${tone}`}>{status}</span>
}

export function BoqTable({
  boq, dispatch, selectedId, onSelect, framed = false, ruledTotals = false,
}: VariantProps & {
  selectedId: number | null
  onSelect: (id: number) => void
  /** A border and rounded corners around the table. */
  framed?: boolean
  /** Stage totals marked by a strong rule instead of a fill. */
  ruledTotals?: boolean
}) {
  const { stages } = totalsOf(boq)
  const lines = numberedLines(boq.lines)
  const total = `px-3 py-3 ${ruledTotals ? 'border-t border-ink' : ''}`
  const heading = 'sticky top-0 z-10 border-b border-line bg-surface px-3 py-3 font-medium text-muted'

  return (
    <table className={`w-full table-fixed border-separate border-spacing-0 bg-surface text-sm ${framed ? 'rounded-xl border border-line' : ''}`}>
      <thead>
        <tr>
          <th scope="col" className={`${heading} w-12 text-left ${framed ? 'rounded-tl-xl' : ''}`}>No.</th>
          <th scope="col" className={`${heading} text-left`}>Description</th>
          <th scope="col" className={`${heading} w-18 text-left`}>Unit</th>
          <th scope="col" className={`${heading} w-24 text-right`}>Quantity</th>
          <th scope="col" className={`${heading} w-29 text-right`}>Rate (NRs)</th>
          <th scope="col" className={`${heading} w-32 text-right ${framed ? 'rounded-tr-xl' : ''}`}>Amount (NRs)</th>
        </tr>
      </thead>
      {SECTIONS.map((section, s) => (
        <tbody key={section.id}>
          <tr>
            <th scope="rowgroup" colSpan={6} className="px-3 pt-8 pb-3 text-left text-base font-semibold">
              <span className="mr-3 text-muted">{s + 1}</span>
              {section.name}
            </th>
          </tr>
          {lines
            .filter(({ line }) => line.section === section.id)
            .map(({ line, number: no }) => (
              <LineRow
                key={line.id} line={line} no={no} selected={line.id === selectedId} dispatch={dispatch}
                autoFocus={boq.focusId === line.id} onSelect={() => onSelect(line.id)}
              />
            ))}
          <tr>
            <td colSpan={6} className="border-t border-line px-3 py-2">
              <button className={textButton} onClick={() => dispatch({ type: 'addLine', section: section.id as SectionId })}>
                Add line<span className="sr-only"> to {section.name}</span>
              </button>
            </td>
          </tr>
          <tr className={`font-semibold ${ruledTotals ? '' : 'bg-sunken'}`}>
            <td colSpan={5} className={`${total} ${framed && s === 2 ? 'rounded-bl-xl' : ''}`}>{section.name} total</td>
            <td className={`${number} ${total} ${framed && s === 2 ? 'rounded-br-xl' : ''}`}>{money(stages[section.id])}</td>
          </tr>
        </tbody>
      ))}
    </table>
  )
}

function LineRow({
  line, no, selected, dispatch, autoFocus, onSelect,
}: {
  line: Line
  no: string
  selected: boolean
  dispatch: Dispatch<Action>
  autoFocus: boolean
  onSelect: () => void
}) {
  const { measured, quantity, amount, problems } = measureLine(line)
  const edit = (patch: Partial<Omit<Line, 'id' | 'rows'>>) => dispatch({ type: 'editLine', id: line.id, patch })
  const cell = 'border-t border-line px-1 py-2 align-top'
  const rateChanged = line.sampleRate !== null && line.rate !== line.sampleRate

  return (
    <tr className={`${line.excluded ? 'text-muted' : ''} ${selected ? 'bg-sunken' : ''}`}>
      <td className={`${cell} pt-3.5 pl-3 font-numeric text-muted tabular-nums`}>{no}</td>
      <td className={cell}>
        <textarea
          aria-label={`Description, line ${no}`}
          autoFocus={autoFocus}
          rows={1}
          placeholder="Describe the work"
          className="field-sizing-content w-full resize-none rounded-lg border border-transparent bg-transparent px-2 py-1.5 placeholder:text-muted hover:border-control focus:border-control"
          value={line.description}
          onChange={(e) => edit({ description: e.target.value })}
        />
        <div className="flex flex-wrap items-center">
          <button
            id={`measure-${line.id}`}
            className={`${textButton} scroll-my-24 text-left text-xs`}
            aria-pressed={selected}
            onClick={onSelect}
          >
            See {countLabel(line)}
            <span className="sr-only">, line {no}</span>
          </button>
          <StatusLabel line={line} />
          {problems > 0 && (
            <span className="px-2 text-xs font-medium text-danger">
              {problems} {problems === 1 ? 'row is' : 'rows are'} incomplete and not counted
            </span>
          )}
        </div>
      </td>
      <td className={cell}>
        <select
          aria-label={`Unit, line ${no}`}
          className="w-full rounded-lg border border-transparent bg-transparent py-1.5 pl-1 hover:border-control focus:border-control"
          value={line.unit}
          onChange={(e) => edit({ unit: e.target.value as Unit })}
        >
          {UNITS.map((unit) => <option key={unit}>{unit}</option>)}
        </select>
      </td>
      <td className={cell}>
        <NumberField quiet label={`Quantity, line ${no}`} placeholder="0.00" format={money} value={quantity} onChange={(typedQuantity) => edit({ typedQuantity })} />
        {line.typedQuantity !== null && measured !== null && (
          <span className={`${number} -ml-4 block px-2 pt-1 text-xs whitespace-nowrap text-muted`}>{money(measured)} measured</span>
        )}
      </td>
      <td className={cell}>
        <NumberField quiet label={`Rate, line ${no}`} placeholder="0.00" format={money} value={line.rate} onChange={(rate) => edit({ rate })} />
        {line.sampleRate !== null && (
          <span className={`${number} block px-2 pt-1 text-xs text-muted`}>
            {rateChanged ? `${money(line.sampleRate)} sample` : 'Sample rate'}
          </span>
        )}
      </td>
      <td className={`${cell} ${number} pt-3.5 pr-3`}>{amount === null ? '–' : money(amount)}</td>
    </tr>
  )
}

const ROW_COLUMNS = 'grid-cols-[repeat(4,minmax(0,1fr))_4.5rem_2rem]'
const SIZES = [
  { key: 'l', name: 'Length' },
  { key: 'b', name: 'Breadth' },
  { key: 'h', name: 'Height' },
] as const

export function MeasurementEditor({
  line, boq, dispatch,
}: VariantProps & { line: Line }) {
  const { measured, quantity } = measureLine(line)
  const measurable = canMeasure(line.unit)

  return (
    <div className="text-sm">
      {line.rows.length > 0 ? (
        <>
          <div aria-hidden="true" className={`grid ${ROW_COLUMNS} gap-2 pb-2 text-xs font-medium text-muted`}>
            <span className="pr-2 text-right">Number</span>
            {SIZES.map(({ key, name }) => <span key={key} className="pr-2 text-right">{name} (ft)</span>)}
            <span className="text-right">{measurable ? `Total (${line.unit})` : 'Total'}</span>
          </div>
          <ul className="space-y-4">
            {line.rows.map((row, i) => (
              <MeasurementRow
                key={row.id} row={row} index={i + 1} unit={line.unit}
                autoFocus={boq.focusId === row.id}
                onEdit={(patch) => dispatch({ type: 'editRow', id: line.id, rowId: row.id, patch })}
                onDelete={() => dispatch({ type: 'deleteRow', id: line.id, rowId: row.id })}
              />
            ))}
          </ul>
        </>
      ) : (
        <p className="text-muted">
          {!measurable
            ? `${line.unit} is a weight, so it can't be worked out from sizes. Type the quantity in the BOQ.`
            : line.typedQuantity !== null
              ? 'This quantity was typed in with no measurements behind it, so it is marked assumed.'
              : 'No measurements yet. Add a row, or type the quantity in the BOQ.'}
        </p>
      )}

      {measured !== null && (
        <div className="mt-4 border-t border-line pt-3">
          <p className="flex justify-between gap-4 font-semibold">
            Measured quantity <span className={number}>{money(measured)} {line.unit}</span>
          </p>
          {line.typedQuantity !== null && quantity !== null && (
            <p className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
              <button className={`${textButton} -ml-2`} onClick={() => dispatch({ type: 'editLine', id: line.id, patch: { typedQuantity: null } })}>
                Use measured quantity
              </button>
              <span>Overridden to <span className={number}>{money(quantity)} {line.unit}</span></span>
            </p>
          )}
          <p className="mt-2 text-xs text-muted">
            Number × length × breadth × height, using the sizes filled in. Feet are converted at 0.3048 m. Use a negative number to subtract an opening.
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1">
        {measurable && (
          <button className={`${secondaryButton} py-1`} onClick={() => dispatch({ type: 'addRow', id: line.id })}>Add measurement</button>
        )}
        <button className={textButton} onClick={() => dispatch({ type: 'editLine', id: line.id, patch: { excluded: !line.excluded } })}>
          {line.excluded ? 'Include in total' : 'Exclude from total'}
        </button>
        <button className={`${textButton} text-danger`} onClick={() => dispatch({ type: 'deleteLine', id: line.id })}>Delete line</button>
      </div>
    </div>
  )
}

function MeasurementRow({
  row, index, unit, autoFocus, onEdit, onDelete,
}: {
  row: Row
  index: number
  unit: Unit
  autoFocus: boolean
  onEdit: (patch: Partial<Omit<Row, 'id'>>) => void
  onDelete: () => void
}) {
  const { quantity, problem } = measureRow(row, unit)
  return (
    <li>
      <div className={`grid ${ROW_COLUMNS} items-start gap-2`}>
        <input
          aria-label={`What is measured, row ${index}`}
          autoFocus={autoFocus}
          placeholder="For example, front wall"
          className="col-span-full w-full rounded-lg border border-control bg-surface px-2 py-1.5 placeholder:text-muted"
          value={row.label}
          onChange={(e) => onEdit({ label: e.target.value })}
        />
        <NumberField allowNegative label={`Number, row ${index}`} placeholder="1" value={row.nos} onChange={(nos) => onEdit({ nos })} />
        {SIZES.map(({ key, name }) => (
          <NumberField key={key} label={`${name} in feet, row ${index}`} placeholder="–" value={row[key]} onChange={(n) => onEdit({ [key]: n })} />
        ))}
        <span className={`${number} py-1.5`}>{quantity === null ? '–' : money(quantity)}</span>
        <button aria-label={`Delete row ${index}`} className={`${pressable} size-8 rounded-lg text-lg leading-none text-muted hover:bg-sunken hover:text-ink`} onClick={onDelete}>×</button>
      </div>
      {problem && <p className="mt-1 text-xs text-danger">Not counted: {problem}</p>}
    </li>
  )
}

export function Summary({ boq, dispatch, breakdownOnly = false }: VariantProps & { breakdownOnly?: boolean }) {
  const totals = totalsOf(boq)
  const excluded = boq.lines.filter((l) => l.excluded).length
  const edit = (patch: Partial<Settings>) => dispatch({ type: 'editSettings', patch })
  const row = 'flex items-center justify-between gap-4 border-t border-line py-3'
  const percent = (name: string, key: 'sanitaryPercent' | 'electricalPercent' | 'vatPercent', note: string, amount: number) => (
    <div className={row}>
      <dt className="flex items-center gap-2">
        <span>{name}{note && <span className="block text-xs text-muted">{note}</span>}</span>
        <span className="w-14"><NumberField label={`${name} percent`} value={boq.settings[key]} onChange={(n) => edit({ [key]: n })} /></span>
        <span className="text-muted">%</span>
      </dt>
      <dd className={number}>{money(amount)}</dd>
    </div>
  )
  return (
    <section aria-label="Summary" className="text-sm">
      {!breakdownOnly && (
        <div className="flex items-baseline justify-between pb-3">
          <h2 className="text-xl font-semibold">Summary</h2>
          <span className="text-muted">NRs</span>
        </div>
      )}
      <dl>
        {SECTIONS.map(({ id, name }) => (
          <div key={id} className={row}><dt>{name}</dt><dd className={number}>{money(totals.stages[id])}</dd></div>
        ))}
        {percent('Sanitary', 'sanitaryPercent', 'of super structure', totals.sanitary)}
        {percent('Electrical', 'electricalPercent', 'of super structure', totals.electrical)}
        <div className={row}>
          <dt>Water tank <span className="text-muted">lump sum</span></dt>
          <dd className="w-32"><NumberField label="Water tank lump sum" placeholder="0.00" format={money} value={boq.settings.waterTank} onChange={(waterTank) => edit({ waterTank })} /></dd>
        </div>
        <div className={`${row} font-semibold`}><dt>Total before VAT</dt><dd className={number}>{money(totals.beforeVat)}</dd></div>
        {percent('VAT', 'vatPercent', '', totals.vat)}
        {!breakdownOnly && (
          <div className="flex items-baseline justify-between gap-4 border-t border-ink pt-4 text-xl font-semibold">
            <dt>Grand total</dt><dd className={number}>{money(totals.grand)}</dd>
          </div>
        )}
      </dl>
      {excluded > 0 && (
        <p className="mt-3 text-muted">{excluded} excluded {excluded === 1 ? 'line is' : 'lines are'} not in this total.</p>
      )}
    </section>
  )
}

const countLabel = (line: Line) =>
  line.rows.length === 1 ? '1 measurement' : `${line.rows.length || ''} measurements`.trim()
