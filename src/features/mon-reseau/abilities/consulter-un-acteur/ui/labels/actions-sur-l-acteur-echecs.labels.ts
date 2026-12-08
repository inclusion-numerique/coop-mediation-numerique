import { messagesDEchec } from '@/libraries/nextjs'

export const RETIRER_L_ACTEUR_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Vous ne pouvez pas gérer les membres de cette équipe',
  PasMembre: 'Ce médiateur ne fait plus partie de l’équipe',
})

export const INVITER_L_ACTEUR_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Seul un coordinateur peut inviter des membres',
  CoordinateurIntrouvable: 'Cette équipe n’existe plus',
  AucuneInvitationAEnvoyer:
    'Aucune invitation envoyée : cette personne est déjà membre de votre équipe ou attend déjà votre invitation',
})
