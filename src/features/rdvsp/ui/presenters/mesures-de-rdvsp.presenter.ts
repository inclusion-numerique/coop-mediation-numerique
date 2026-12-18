export type MesureDeRdvsp = {
  readonly categorie: 'Rdvsp'
  readonly action:
    | 'account_connected'
    | 'account_disconnected'
    | 'appointment_booking_started'
}

export const mesureDuCompte = (connecte: boolean): MesureDeRdvsp => ({
  categorie: 'Rdvsp',
  action: connecte ? 'account_connected' : 'account_disconnected',
})
