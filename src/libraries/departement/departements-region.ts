import departementsDuDecoupage from '@etalab/decoupage-administratif/data/departements.json'
import regionsDuDecoupage from '@etalab/decoupage-administratif/data/regions.json'

export type DepartementRegion = {
  code: string
  nom: string
  region: string
}

const zonesDesDepartements: ReadonlySet<string> = new Set(['metro', 'drom'])

const nomsDesRegions = new Map(
  regionsDuDecoupage.map(({ code, nom }) => [code, nom]),
)

const departementsRegion: DepartementRegion[] = departementsDuDecoupage
  .filter(({ zone }) => zonesDesDepartements.has(zone))
  .flatMap(({ code, nom, region }) => {
    const nomDeLaRegion = nomsDesRegions.get(region)
    return nomDeLaRegion ? [{ code, nom, region: nomDeLaRegion }] : []
  })

export const departementsRegionByCode = new Map<string, DepartementRegion>(
  departementsRegion.map((dep) => [dep.code, dep]),
)
