export type TypologieAnnuaire =
  | 'ACIPHC'
  | 'ASSO'
  | 'CC'
  | 'CCAS'
  | 'CD'
  | 'CIAS'
  | 'EPCI'
  | 'ESS'

export type CaracteristiquesDeLUniteLegale = {
  readonly nature_juridique: string
  readonly complements?: {
    readonly est_association: boolean
    readonly est_ess: boolean
    readonly est_siae: boolean
  }
}

const TYPOLOGIE_PAR_NATURE_JURIDIQUE = new Map<string, TypologieAnnuaire>([
  ['7220', 'CD'],
  ['7340', 'EPCI'],
  ['7341', 'EPCI'],
  ['7342', 'EPCI'],
  ['7343', 'EPCI'],
  ['7344', 'EPCI'],
  ['7345', 'EPCI'],
  ['7346', 'CC'],
  ['7347', 'EPCI'],
  ['7348', 'EPCI'],
  ['7361', 'CCAS'],
  ['7367', 'CIAS'],
])

const typologieParComplement = (
  complements: CaracteristiquesDeLUniteLegale['complements'],
): TypologieAnnuaire | null =>
  complements?.est_ess ? 'ESS' : complements?.est_siae ? 'ACIPHC' : null

export const getTypologieFromApiEntreprise = ({
  nature_juridique,
  complements,
}: CaracteristiquesDeLUniteLegale): TypologieAnnuaire | null =>
  complements?.est_association
    ? 'ASSO'
    : (TYPOLOGIE_PAR_NATURE_JURIDIQUE.get(nature_juridique) ??
      typologieParComplement(complements))
