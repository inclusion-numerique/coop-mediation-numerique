import type { PageSize, Search } from '@arckit/resultset'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import type {
  BeneficiaireExportRow,
  FiltresDeLExport,
} from './beneficiaire-a-exporter'

export type ListerLesBeneficiairesAExporter = (input: {
  readonly mediateurId: MediateurId
  readonly search?: Search
  readonly pageSize: PageSize
  readonly maintenant: Date
}) => Promise<{
  readonly items: readonly BeneficiaireExportRow[]
  readonly totalItems: number
}>

export type ConstruireLeClasseurDesBeneficiaires<Auteur, Classeur> = (input: {
  readonly beneficiaires: readonly BeneficiaireExportRow[]
  readonly filters: FiltresDeLExport
  readonly matchesCount: number
  readonly auteur: Auteur
  readonly worksheetGenerationDate: Date
}) => Classeur

export type ExporterBeneficiairesPorts<Auteur, Classeur> = {
  readonly listerBeneficiaires: ListerLesBeneficiairesAExporter
  readonly construireLeClasseur: ConstruireLeClasseurDesBeneficiaires<
    Auteur,
    Classeur
  >
}
