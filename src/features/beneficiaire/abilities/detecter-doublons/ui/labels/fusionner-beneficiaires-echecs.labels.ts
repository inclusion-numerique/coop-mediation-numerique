import { messagesDEchec } from '@/libraries/nextjs'

export const FUSIONNER_BENEFICIAIRES_ECHECS = messagesDEchec({
  BeneficiaireSourceIntrouvable:
    'Un des bénéficiaires à fusionner n’existe plus ou a déjà été fusionné. Rechargez la page pour mettre à jour la liste des doublons.',
  BeneficiaireDestinationIntrouvable:
    'Un des bénéficiaires à conserver n’existe plus ou a déjà été fusionné. Rechargez la page pour mettre à jour la liste des doublons.',
})
