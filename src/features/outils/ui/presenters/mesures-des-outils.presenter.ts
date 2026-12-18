export type MesureDesOutils = {
  readonly categorie: 'Tools'
  readonly action: 'tool_viewed' | 'learn_more_clicked'
  readonly nom: string
}

export const mesureDeLaConsultation = (slug: string): MesureDesOutils => ({
  categorie: 'Tools',
  action: 'tool_viewed',
  nom: slug,
})

export const mesureDuLienEnSavoirPlus = (slug: string): MesureDesOutils => ({
  categorie: 'Tools',
  action: 'learn_more_clicked',
  nom: slug,
})
