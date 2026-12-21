export type TypeDeSaisie = 'individual' | 'collective' | 'coordination'

export type OrigineDeSaisie = 'manual' | 'rdvsp' | 'edit'

export type BeneficiaireDeSaisie = 'followed' | 'anonymous'

type Renseigne = 'filled' | 'empty'

export type MesureDeLaSaisie =
  | {
      readonly categorie: 'Activity'
      readonly action: 'entry_opened'
      readonly nom: TypeDeSaisie
    }
  | {
      readonly categorie: 'Activity'
      readonly action: 'entry_saved' | 'entry_abandoned'
      readonly nom: TypeDeSaisie
      readonly valeur: number
    }
  | {
      readonly categorie: 'Activity'
      readonly action: 'entry_origin'
      readonly nom: OrigineDeSaisie
    }
  | {
      readonly categorie: 'Activity'
      readonly action: 'entry_beneficiary'
      readonly nom: BeneficiaireDeSaisie
    }
  | {
      readonly categorie: 'Activity'
      readonly action: 'entry_notes'
      readonly nom: Renseigne
    }
  | {
      readonly categorie: 'Activity'
      readonly action: 'entry_tags'
      readonly nom: Renseigne
      readonly valeur: number
    }

const BALISE = /<[^>]*>/g

export const origineDeLaSaisie = ({
  id,
  rdvServicePublicId,
}: {
  readonly id?: string | null | undefined
  readonly rdvServicePublicId?: number | null | undefined
}): OrigineDeSaisie => {
  if (id != null) {
    return 'edit'
  }
  return rdvServicePublicId == null ? 'manual' : 'rdvsp'
}

export const beneficiaireDeLaSaisie = (
  beneficiaire: { readonly id?: string | null | undefined } | null | undefined,
): BeneficiaireDeSaisie => (beneficiaire?.id == null ? 'anonymous' : 'followed')

const notesRenseignees = (notes: string | null | undefined): Renseigne =>
  (notes ?? '').replace(BALISE, '').trim() === '' ? 'empty' : 'filled'

export const mesureDOuverture = (type: TypeDeSaisie): MesureDeLaSaisie => ({
  categorie: 'Activity',
  action: 'entry_opened',
  nom: type,
})

export const mesureDAbandon = ({
  type,
  duree,
}: {
  readonly type: TypeDeSaisie
  readonly duree: number
}): MesureDeLaSaisie => ({
  categorie: 'Activity',
  action: 'entry_abandoned',
  nom: type,
  valeur: duree,
})

export type DetailsDeLEnregistrement = {
  readonly beneficiaire?: BeneficiaireDeSaisie
  readonly notes: string | null | undefined
  readonly tags: readonly unknown[]
}

export const mesuresDeLEnregistrement = ({
  type,
  origine,
  duree,
  beneficiaire,
  notes,
  tags,
}: DetailsDeLEnregistrement & {
  readonly type: TypeDeSaisie
  readonly origine: OrigineDeSaisie
  readonly duree: number
}): readonly MesureDeLaSaisie[] => [
  { categorie: 'Activity', action: 'entry_saved', nom: type, valeur: duree },
  { categorie: 'Activity', action: 'entry_origin', nom: origine },
  ...(beneficiaire === undefined
    ? []
    : [
        {
          categorie: 'Activity',
          action: 'entry_beneficiary',
          nom: beneficiaire,
        } satisfies MesureDeLaSaisie,
      ]),
  {
    categorie: 'Activity',
    action: 'entry_notes',
    nom: notesRenseignees(notes),
  },
  {
    categorie: 'Activity',
    action: 'entry_tags',
    nom: tags.length === 0 ? 'empty' : 'filled',
    valeur: tags.length,
  },
]
