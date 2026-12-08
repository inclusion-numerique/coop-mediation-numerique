import { messagesDEchec } from '@/libraries/nextjs'

export const INVITER_DES_MEMBRES_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Seul un coordinateur peut inviter des membres',
  CoordinateurIntrouvable: 'Cette équipe n’existe plus',
  AucuneInvitationAEnvoyer:
    'Aucune invitation envoyée : chaque personne choisie est déjà membre de votre équipe ou attend déjà votre invitation',
})
