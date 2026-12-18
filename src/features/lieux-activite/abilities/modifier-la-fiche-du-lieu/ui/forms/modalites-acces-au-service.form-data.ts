import { formOptions } from '@tanstack/react-form'
import type { ValeursDeModalitesAccesAuService } from '../../action/modifier-la-fiche-du-lieu.validation'

const valeursInitiales: ValeursDeModalitesAccesAuService = {
  section: 'ModalitesAccesAuService',
  surPlace: null,
  parTelephone: null,
  numeroTelephone: null,
  parMail: null,
  adresseMail: null,
  fraisACharge: [],
}

export const modalitesAccesAuServiceFormOptions = formOptions({
  defaultValues: valeursInitiales,
})
