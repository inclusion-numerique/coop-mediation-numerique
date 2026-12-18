export const coopCartographieNationaleSource = 'Coop numérique'

export const minCartographieNationaleSource = 'Mon Inclusion Numérique'

const libellesDesSources: ReadonlyMap<string, string> = new Map([
  ['fredo', 'Fredo'],
])

export const libelleDeLaSource = (source: string): string =>
  libellesDesSources.get(source) ?? source
