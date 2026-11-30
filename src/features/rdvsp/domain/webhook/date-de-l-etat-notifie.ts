export type DatesDeLaNotification = {
  readonly calculeeLe: Date | null
  readonly survenueLe: Date | null
  readonly horodatage: Date | null
}

export const dateDeLEtatNotifie = ({
  calculeeLe,
  survenueLe,
  horodatage,
}: DatesDeLaNotification): Date | null => calculeeLe ?? survenueLe ?? horodatage

export const dateDeLaModification = ({
  survenueLe,
  horodatage,
}: Omit<DatesDeLaNotification, 'calculeeLe'>): Date | null =>
  survenueLe ?? horodatage
