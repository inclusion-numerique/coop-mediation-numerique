import { pluriel } from '@/libraries/pluriel'

export const mediateursNonAffiches = ({
  nombre,
  enRecherche,
}: {
  nombre: number
  enRecherche: boolean
}): string =>
  `${nombre} ${pluriel(nombre, 'médiateur n’est pas affiché', 'médiateurs ne sont pas affichés')}, ${enRecherche ? 'précisez votre recherche' : 'saisissez un nom ou une adresse électronique'}`
