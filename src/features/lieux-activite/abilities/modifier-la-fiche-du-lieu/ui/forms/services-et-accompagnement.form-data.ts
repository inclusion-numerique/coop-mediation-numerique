import { formOptions } from '@tanstack/react-form'
import type { ValeursDeServicesEtAccompagnement } from '../../action/modifier-la-fiche-du-lieu.validation'

const valeursInitiales: ValeursDeServicesEtAccompagnement = {
  section: 'ServicesEtAccompagnement',
  services: [],
  modalitesAccompagnement: [],
}

export const servicesEtAccompagnementFormOptions = formOptions({
  defaultValues: valeursInitiales,
})
