import type { AnalyseResponse } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import { CelluleDeLAnalyse } from './CelluleDeLAnalyse'
import { StatutDeLaLigne } from './StatutDeLaLigne'

export const LigneDeLAnalyse = ({
  row,
}: {
  row: AnalyseResponse['analysis']['rows'][number]
}) => (
  <>
    <td>
      <StatutDeLaLigne enErreur={Boolean(row.errors)} />
    </td>
    <CelluleDeLAnalyse error={row.errors?.nom}>
      {row.values.nom}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.prenom}>
      {row.values.prenom}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.anneeNaissance}>
      {row.values.anneeNaissance}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.communeCodeInsee}>
      {row.values.communeCodeInsee}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.communeNom}>
      {row.values.communeNom}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.communeCodePostal}>
      {row.values.communeCodePostal}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.email}>
      {row.values.email}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.genre}>
      {row.values.genre}
    </CelluleDeLAnalyse>
    <CelluleDeLAnalyse error={row.errors?.notesSupplementaires}>
      {row.values.notesSupplementaires}
    </CelluleDeLAnalyse>
  </>
)
