export type Period = 'am' | 'pm'

export const daysTexts = {
  Mo: 'lundi',
  Tu: 'mardi',
  We: 'mercredi',
  Th: 'jeudi',
  Fr: 'vendredi',
  Sa: 'samedi',
  Su: 'dimanche',
}

export const periodsTexts: Record<Period, string> = {
  am: 'matin',
  pm: 'après-midi',
}
