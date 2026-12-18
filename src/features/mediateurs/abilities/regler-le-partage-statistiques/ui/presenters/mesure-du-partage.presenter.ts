export type MesureDuPartage = {
  readonly categorie: 'Statistics'
  readonly action: 'share_link_created' | 'share_link_revoked'
}

export const mesureDuPartage = (actif: boolean): MesureDuPartage => ({
  categorie: 'Statistics',
  action: actif ? 'share_link_created' : 'share_link_revoked',
})
