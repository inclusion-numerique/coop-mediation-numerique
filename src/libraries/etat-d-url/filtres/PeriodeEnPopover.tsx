'use client'

import { filtreDePeriode } from '../definition'
import { FiltresEnPopover } from './FiltresEnPopover'
import { PeriodeEnLigne } from './PeriodeEnLigne'

export const PeriodeEnPopover = ({
  debut,
  derniere,
  aujourdhui,
}: {
  debut?: Date | undefined
  derniere?: Date | undefined
  aujourdhui?: Date
}) => (
  <FiltresEnPopover
    titre="Période"
    filtres={[filtreDePeriode]}
    resume={(libelles) => libelles.join(', ')}
  >
    <PeriodeEnLigne
      debut={debut}
      derniere={derniere}
      {...(aujourdhui === undefined ? {} : { aujourdhui })}
    />
  </FiltresEnPopover>
)
