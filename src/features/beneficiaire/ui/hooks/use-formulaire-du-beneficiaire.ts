'use client'

import { useSelector } from '@tanstack/react-form'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { z } from 'zod'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { effectiveTrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import {
  type BeneficiaireData,
  BeneficiaireValidation,
} from '@/features/beneficiaire/ui/forms/beneficiaire.validation'
import { hrefDuBeneficiaire } from '@/features/beneficiaire/ui/presenters/liens.presenter'
import type { MesureDesBeneficiaires } from '@/features/beneficiaire/ui/presenters/mesures-des-beneficiaires.presenter'
import type { AdresseBanData } from '@/libraries/adresse'
import { cheminInterne } from '@/libraries/chemin-interne'
import { encodeSerializableState } from '@/libraries/etat-encode'
import type { DefaultValues } from '@/libraries/formulaire'
import { useAppForm } from '@/libraries/formulaire/hooks'
import type { MessagesDEchec, ServerActionResult } from '@/libraries/nextjs'
import {
  adresseAvec,
  avecRepliReseau,
  routeConstruite,
} from '@/libraries/nextjs'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'

const mesurerLesBeneficiaires: Mesurer<MesureDesBeneficiaires> = mesurer

const anneeSaisie = (
  valeur: number | null,
  maintenant: Date,
): AnneeNaissance | null =>
  valeur === null ? null : AnneeNaissance(maintenant).safe(valeur)

export type SaisieEnCours = Readonly<Record<string, unknown>> & {
  readonly participants?: readonly unknown[]
}

export type EnregistrerBeneficiaire<TCode extends string = never> = (
  beneficiaire: BeneficiaireData,
) => Promise<ServerActionResult<{ id: string }, TCode>>

const BeneficiaireFormValidation = BeneficiaireValidation.extend({
  mediateurId: z.string(),
})

type BeneficiaireCraData = {
  id: string
  prenom: string
  nom: string
  communeResidence: AdresseBanData | null
}

const craAvecBeneficiaire = (
  cra: SaisieEnCours,
  beneficiaire: BeneficiaireCraData,
) =>
  'participants' in cra
    ? { ...cra, participants: [...(cra.participants ?? []), beneficiaire] }
    : { ...cra, beneficiaire }

const confirmationDe = (edit: boolean): string =>
  edit
    ? 'Le bénéficiaire a bien été mis à jour.'
    : 'Le bénéficiaire a bien été créé.'

const adresseApresEnregistrement = ({
  retour,
  cra,
  id,
  data,
}: {
  retour: string | undefined
  cra: SaisieEnCours | undefined
  id: string
  data: z.infer<typeof BeneficiaireFormValidation>
}) =>
  routeConstruite(
    adresseAvec(cheminInterne(retour, hrefDuBeneficiaire(id)), {
      v: cra
        ? encodeSerializableState(
            craAvecBeneficiaire(cra, {
              id,
              prenom: data.prenom,
              nom: data.nom,
              communeResidence: data.communeResidence ?? null,
            }),
          )
        : null,
    }),
  )

export const useFormulaireDuBeneficiaire = <TCode extends string>({
  defaultValues,
  save,
  echecs,
  cra,
  retour,
  edit,
}: {
  defaultValues: DefaultValues<BeneficiaireData> & { mediateurId: string }
  save: EnregistrerBeneficiaire<TCode>
  echecs: MessagesDEchec<TCode>
  cra: SaisieEnCours | undefined
  retour: string | undefined
  edit: boolean
}) => {
  const router = useRouter()

  const form = useAppForm({
    validators: { onSubmit: BeneficiaireFormValidation },
    defaultValues,
    onSubmit: async ({ value }) => {
      const saisie = BeneficiaireFormValidation.safeParse(value)
      if (!saisie.success) {
        createToast({ priority: 'error', message: echecs.SaisieInvalide })
        return
      }
      const data = saisie.data
      const result = await avecRepliReseau(save)(data)

      if (!result.success) {
        createToast({
          priority: 'error',
          message: echecs[result.error.code],
        })
        return
      }

      const beneficiaire = result.data
      if (!edit) {
        mesurerLesBeneficiaires({
          categorie: 'Beneficiaries',
          action: 'created',
        })
      }

      createToast({ priority: 'success', message: confirmationDe(edit) })

      router.push(
        adresseApresEnregistrement({ retour, cra, id: beneficiaire.id, data }),
      )
      router.refresh()
    },
  })

  const isPending = useSelector(form.store, (state) => state.isSubmitting)

  useEffect(() => {
    const maintenant = new Date()
    const trancheAgeFromAnnee = effectiveTrancheAge(
      anneeSaisie(form.getFieldValue('anneeNaissance') ?? null, maintenant),
      null,
      maintenant,
    )
    if (
      trancheAgeFromAnnee &&
      form.getFieldValue('trancheAge') !== trancheAgeFromAnnee
    ) {
      form.setFieldValue('trancheAge', trancheAgeFromAnnee)
    }
  }, [form])

  return { form, isPending }
}
