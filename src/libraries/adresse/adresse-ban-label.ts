import type { AdresseBanData } from '@/libraries/adresse/adresse-ban-validation'

export const getAdresseBanLabel = ({
  nom,
  codePostal,
  commune,
}: Pick<AdresseBanData, 'commune' | 'nom' | 'codePostal'>): string =>
  `${nom}, ${codePostal ? `${codePostal} ` : ''}${commune}`
