import { messagesDEchec } from '@/libraries/nextjs'

export const CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ECHECS = messagesDEchec({
  UtilisateurIntrouvable: 'Ce compte est introuvable',
  AucuneConfirmationAttendue:
    'Votre réponse a déjà été prise en compte, rechargez la page',
  SansEmployeuseAConfirmer:
    'Aucune structure employeuse à confirmer, rechargez la page',
  EmployeuseChangee: 'Votre structure employeuse a changé, rechargez la page',
})
