import { useState } from 'react'

import { BoqTable, MeasurementEditor, Summary, countLabel, type VariantProps } from './parts'

/** Measurements open under their own line. Several can be open at once. */
export function Unfold({ boq, dispatch }: VariantProps) {
  const [openIds, setOpenIds] = useState<ReadonlySet<number>>(new Set())

  return (
    <>
      <BoqTable
        boq={boq}
        dispatch={dispatch}
        openIds={openIds}
        measureLabel={(line, open) => `${open ? 'Hide' : 'Show'} ${countLabel(line)}`}
        onMeasure={({ id }) => {
          const next = new Set(openIds)
          if (!next.delete(id)) next.add(id)
          setOpenIds(next)
        }}
        detail={(line) => (
          <div className="mr-3 mb-4 ml-14 rounded-lg border border-line bg-page p-4">
            <MeasurementEditor line={line} boq={boq} dispatch={dispatch} />
          </div>
        )}
      />
      <div className="mt-12 ml-auto max-w-xl"><Summary boq={boq} dispatch={dispatch} /></div>
    </>
  )
}
