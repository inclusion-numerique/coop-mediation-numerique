import { messagesDEchec } from '@/libraries/nextjs'

export const INVITER_DES_MEMBRES_ECHECS = messagesDEchec({
  ActionNonAutorisee: 'Seul un coordinateur peut inviter des membres',
  CoordinateurIntrouvable: 'Cette équipe n’existe plus',
  AucuneInvitationAEnvoyer:
    'Aucune invitation envoyée : chaque personne choisie est déjà membre de votre équipe, attend déjà votre invitation ou en a reçu une il y a moins d’une heure',
  PlafondDInvitationsAtteint:
    'Aucune invitation envoyée : vous avez atteint le nombre maximal d’invitations sur vingt-quatre heures. Réessayez plus tard',
})
