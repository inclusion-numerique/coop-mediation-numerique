import { messagesDEchec } from '@/libraries/nextjs'

export const VALIDER_ECHECS = messagesDEchec({
  ProfilNonChoisi:
    'Vous devez choisir un profil avant de valider votre inscription',
  InscriptionDejaValidee: 'Votre inscription est déjà validée',
  CompteDeRoleIntrouvable:
    'Impossible de valider une inscription sans profil médiateur ou coordinateur',
  EmployeuseInconnue:
    'Renseignez votre structure employeuse dans ProConnect avant de valider votre inscription',
})
