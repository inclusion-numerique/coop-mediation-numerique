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

export const MESURE_DE_L_ACCEPTATION: MesureDeLEquipe = {
  categorie: 'Team',
  action: 'invitation_accepted',
}

export const MESURE_DU_REFUS: MesureDeLEquipe = {
  categorie: 'Team',
  action: 'invitation_declined',
}

export const MESURE_DE_LA_RELANCE: MesureDeLEquipe = {
  categorie: 'Team',
  action: 'invitation_resent',
}

export const MESURE_DE_L_EXPORT: MesureDeLEquipe = {
  categorie: 'Team',
  action: 'members_exported',
}

export const mesureDesInvitations = (nombre: number): MesureDeLEquipe => ({
  categorie: 'Team',
  action: 'invitations_sent',
  valeur: nombre,
})
