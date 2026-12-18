'use client'

import type { CommuneDuCra } from '@/features/activites/ui/forms/commune-du-cra.validation'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { useFormulaireDeLAccompagnementIndividuel } from './use-formulaire-de-l-accompagnement-individuel'

type Formulaire = ReturnType<
  typeof useFormulaireDeLAccompagnementIndividuel
>['form']

export const useSynchronisationDesCommunes = (form: Formulaire) => {
  const syncWithCommuneResidenceBeneficiaire = (item: CommuneDuCra) => {
    const communeResidence = form.getFieldValue('beneficiaire.communeResidence')
    const typeLieu = form.getFieldValue('typeLieu')
    if (communeResidence?.id != null || typeLieu !== 'Domicile') {
      return
    }
    form.setFieldValue('beneficiaire.communeResidence', item)
  }

  const syncLieuCommuneDataWithBeneficiaire = () => {
    const lieuCommuneData = form.getFieldValue('lieuCommuneData')
    if (lieuCommuneData?.id != null) {
      return
    }
    const communeResidence = form.getFieldValue('beneficiaire.communeResidence')
    if (communeResidence?.id == null) {
      return
    }
    form.setFieldValue('lieuCommuneData', communeResidence)
  }

  const onSelectBeneficiaire = (beneficiaire: BeneficiaireDuCra) => {
    const typeLieu = form.getFieldValue('typeLieu')
    if (typeLieu !== 'Domicile') {
      return
    }
    const lieuCommuneData = form.getFieldValue('lieuCommuneData')
    if (lieuCommuneData?.id != null) {
      return
    }
    if (beneficiaire.communeResidence == null) {
      return
    }
    form.setFieldValue('lieuCommuneData', beneficiaire.communeResidence)
  }

  return {
    syncWithCommuneResidenceBeneficiaire,
    syncLieuCommuneDataWithBeneficiaire,
    onSelectBeneficiaire,
  }
}
