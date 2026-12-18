export type ProvenanceDuLieu = 'existing' | 'new'

export type MesureDesLieux =
  | {
      readonly categorie: 'Locations'
      readonly action: 'location_added'
      readonly nom: ProvenanceDuLieu
      readonly valeur: number
    }
  | {
      readonly categorie: 'Locations'
      readonly action: 'location_updated'
      readonly nom: string
    }
  | {
      readonly categorie: 'Locations'
      readonly action: 'visibility_set'
      readonly nom: 'visible' | 'hidden'
    }

export const mesureDeLAjout = ({
  provenance,
  nombre,
}: {
  readonly provenance: ProvenanceDuLieu
  readonly nombre: number
}): MesureDesLieux => ({
  categorie: 'Locations',
  action: 'location_added',
  nom: provenance,
  valeur: nombre,
})

export const mesureDeLaModification = (section: string): MesureDesLieux => ({
  categorie: 'Locations',
  action: 'location_updated',
  nom: section,
})

export const mesureDeLaVisibilite = (visible: boolean): MesureDesLieux => ({
  categorie: 'Locations',
  action: 'visibility_set',
  nom: visible ? 'visible' : 'hidden',
})
