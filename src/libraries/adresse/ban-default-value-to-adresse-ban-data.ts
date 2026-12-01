import type { AdresseBanData } from '@/libraries/adresse/adresse-ban-validation'

export const banDefaultValueToAdresseBanData = ({
  codeInsee,
  codePostal,
  label,
  contexte,
  id,
  longitude,
  latitude,
  nom,
  commune,
}: Partial<AdresseBanData>): AdresseBanData => ({
  id: id ?? codeInsee ?? '',
  codeInsee: codeInsee ?? '',
  codePostal: codePostal ?? '',
  label: label ?? `${commune ?? ''} · ${codePostal}`,
  contexte: contexte ?? '',
  longitude: longitude ?? 0,
  latitude: latitude ?? 0,
  nom: nom ?? '',
  commune: commune ?? '',
})
