export type MesureDesBeneficiaires =
  | {
      readonly categorie: 'Beneficiaries'
      readonly action: 'created' | 'exported'
    }
  | {
      readonly categorie: 'Beneficiaries'
      readonly action:
        | 'import_rows'
        | 'import_rejected_rows'
        | 'duplicates_merged'
      readonly valeur: number
    }

export const MESURE_DE_LA_CREATION: MesureDesBeneficiaires = {
  categorie: 'Beneficiaries',
  action: 'created',
}

export const MESURE_DE_L_EXPORT: MesureDesBeneficiaires = {
  categorie: 'Beneficiaries',
  action: 'exported',
}

export const mesuresDeLImport = ({
  lignes,
  refusees,
}: {
  readonly lignes: number
  readonly refusees: number
}): readonly MesureDesBeneficiaires[] => [
  { categorie: 'Beneficiaries', action: 'import_rows', valeur: lignes },
  {
    categorie: 'Beneficiaries',
    action: 'import_rejected_rows',
    valeur: refusees,
  },
]

export const mesureDeLaFusion = (nombre: number): MesureDesBeneficiaires => ({
  categorie: 'Beneficiaries',
  action: 'duplicates_merged',
  valeur: nombre,
})
