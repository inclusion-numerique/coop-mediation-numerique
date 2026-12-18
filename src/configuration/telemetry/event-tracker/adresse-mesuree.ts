import { masquerLesLiensPersonnels } from '../liens-personnels'

const PARAMETRES_PERSONNELS = ['v', 'cra', 'retour', 'suivant']

const PAGES_DES_BENEFICIAIRES = '/coop/mes-beneficiaires'

const IDENTIFIANT = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi

const parametresARetirer = (chemin: string): readonly string[] =>
  chemin.startsWith(PAGES_DES_BENEFICIAIRES)
    ? [...PARAMETRES_PERSONNELS, 'recherche']
    : PARAMETRES_PERSONNELS

const parametresMesures = ({ pathname, searchParams }: URL): string => {
  const retires = parametresARetirer(pathname)
  const gardes = [...searchParams].filter(([nom]) => !retires.includes(nom))
  return gardes.length === 0 ? '' : `?${new URLSearchParams(gardes)}`
}

const cheminMesure = ({ pathname }: URL): string =>
  masquerLesLiensPersonnels(pathname).replace(IDENTIFIANT, '[id]')

export const adresseMesuree = (adresse: string): string => {
  if (!URL.canParse(adresse)) {
    return ''
  }

  const url = new URL(adresse)
  return `${url.origin}${cheminMesure(url)}${parametresMesures(url)}`
}
