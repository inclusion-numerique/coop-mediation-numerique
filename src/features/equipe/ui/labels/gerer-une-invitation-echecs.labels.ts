import { messagesDEchec } from '@/libraries/nextjs'

export const GERER_UNE_INVITATION_ECHECS = messagesDEchec({
  ActionNonAutorisee:
    'Vous ne pouvez pas gérer les invitations de cette équipe',
  InvitationIntrouvable: 'Cette invitation n’existe plus',
  InvitationDejaTraitee: 'Cette invitation a déjà reçu une réponse',
  RelanceTropRecente:
    'Cette invitation vient d’être envoyée, vous pourrez la relancer dans une heure',
  CoordinateurIntrouvable: 'Cette équipe n’existe plus',
  EnvoiEchoue:
    'L’invitation n’a pas pu être renvoyée, veuillez réessayer ultérieurement',
})
