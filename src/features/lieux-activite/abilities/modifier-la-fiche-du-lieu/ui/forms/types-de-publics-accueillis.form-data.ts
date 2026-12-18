import { formOptions } from '@tanstack/react-form'
import type { ValeursDeTypesDePublicsAccueillis } from '../../action/modifier-la-fiche-du-lieu.validation'

const valeursInitiales: ValeursDeTypesDePublicsAccueillis = {
  section: 'TypesDePublicsAccueillis',
  toutPublic: null,
  publicsSpecifiquementAdresses: [],
  priseEnChargeSpecifique: [],
}

export const typesDePublicsAccueillisFormOptions = formOptions({
  defaultValues: valeursInitiales,
})
