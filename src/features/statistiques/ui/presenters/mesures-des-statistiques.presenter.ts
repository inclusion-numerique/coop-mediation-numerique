export type ExportDesStatistiques = 'activities' | 'statistics' | 'pdf'

export type MesureDesStatistiques =
  | {
      readonly categorie: 'Statistics'
      readonly action: 'exported'
      readonly nom: ExportDesStatistiques
    }
  | { readonly categorie: 'Statistics'; readonly action: 'shared_viewed' }

export const MESURE_DE_LA_CONSULTATION_PARTAGEE: MesureDesStatistiques = {
  categorie: 'Statistics',
  action: 'shared_viewed',
}

export const mesureDeLExport = (
  format: ExportDesStatistiques,
): MesureDesStatistiques => ({
  categorie: 'Statistics',
  action: 'exported',
  nom: format,
})
