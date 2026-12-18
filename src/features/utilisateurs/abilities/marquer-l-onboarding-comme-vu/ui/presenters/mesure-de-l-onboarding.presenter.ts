export type MesureDeLOnboarding = {
  readonly categorie: 'Tools'
  readonly action: 'onboarding_viewed' | 'onboarding_skipped'
}

export const mesureDeLOnboarding = (termine: boolean): MesureDeLOnboarding => ({
  categorie: 'Tools',
  action: termine ? 'onboarding_viewed' : 'onboarding_skipped',
})
