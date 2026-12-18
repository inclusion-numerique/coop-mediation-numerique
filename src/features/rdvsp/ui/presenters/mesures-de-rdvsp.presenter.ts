export type MesureDeRdvsp = {
  readonly categorie: 'Rdvsp'
  readonly action:
    | 'account_connected'
    | 'account_disconnected'
    | 'appointment_booking_started'
}

export const MESURE_DE_LA_PRISE_DE_RENDEZ_VOUS: MesureDeRdvsp = {
  categorie: 'Rdvsp',
  action: 'appointment_booking_started',
}

export const mesureDuCompte = (connecte: boolean): MesureDeRdvsp => ({
  categorie: 'Rdvsp',
  action: connecte ? 'account_connected' : 'account_disconnected',
})
