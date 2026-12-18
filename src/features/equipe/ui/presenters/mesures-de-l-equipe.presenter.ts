export type MesureDeLEquipe =
  | {
      readonly categorie: 'Team'
      readonly action:
        | 'invitation_accepted'
        | 'invitation_declined'
        | 'invitation_resent'
        | 'members_exported'
    }
  | {
      readonly categorie: 'Team'
      readonly action: 'invitations_sent'
      readonly valeur: number
    }

export const mesureDesInvitations = (nombre: number): MesureDeLEquipe => ({
  categorie: 'Team',
  action: 'invitations_sent',
  valeur: nombre,
})
