import { messagesDEchec } from '@/libraries/nextjs'

export const FUSIONNER_DES_COMPTES_ECHECS = messagesDEchec({
  FusionSurLeMemeCompte: 'Un compte ne peut pas être fusionné avec lui-même',
  SourceIntrouvable: 'Le compte à fusionner est introuvable',
  CibleIntrouvable: 'Le compte qui reçoit la fusion est introuvable',
  CibleSupprimee: 'Le compte qui reçoit la fusion est supprimé',
  RoleProtege: 'Un compte administrateur ou support ne se fusionne pas',
})
