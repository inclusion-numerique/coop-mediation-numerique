import { messagesDEchec } from '@/libraries/nextjs'

export const ACCEPTER_UNE_INVITATION_ECHECS = messagesDEchec({
  InvitationIntrouvable: 'Cette invitation n’existe plus',
  InvitationDejaTraitee: 'Vous avez déjà répondu à cette invitation',
  MauvaisDestinataire:
    'Cette invitation a été envoyée à une autre adresse email que celle de votre compte',
  InscriptionNonValidee:
    'Finalisez votre inscription : vous rejoindrez cette équipe dès sa validation',
})
