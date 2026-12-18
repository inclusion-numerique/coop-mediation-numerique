import { messagesDEchec } from '@/libraries/nextjs'

export const RETIRER_L_ACTEUR_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Vous ne pouvez pas gérer les membres de cette équipe',
  PasMembre: 'Ce médiateur ne fait plus partie de l’équipe',
})

export const INVITER_L_ACTEUR_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Seul un coordinateur peut inviter des membres',
  CoordinateurIntrouvable: 'Cette équipe n’existe plus',
  AucuneInvitationAEnvoyer:
    'Aucune invitation envoyée : cette personne est déjà membre de votre équipe, attend déjà votre invitation ou en a reçu une il y a moins d’une heure',
  PlafondDInvitationsAtteint:
    'Aucune invitation envoyée : vous avez atteint le nombre maximal d’invitations sur vingt-quatre heures. Réessayez plus tard',
})
