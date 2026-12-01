import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { failure, type Result, success } from '@/libraries/result'
import type {
  FicheEnDouble,
  FusionPrevue,
  GroupeDeDoublons,
  ReleveDesDoublons,
  Separation,
} from './doublons'
import type {
  EchecDeFusionnerLesDoublons,
  SeparationIncoherente,
} from './errors'
import type { FusionnerLesFichesLieesEnDoublePorts } from './ports'

type Personnes = {
  readonly liee: readonly FicheEnDouble[]
  readonly deliees: readonly (readonly FicheEnDouble[])[]
}

const aGarderPlutotQue = (
  fiche: FicheEnDouble,
  autre: FicheEnDouble,
): boolean =>
  fiche.accompagnements === autre.accompagnements
    ? fiche.creation.getTime() < autre.creation.getTime()
    : fiche.accompagnements > autre.accompagnements

const ficheAGarder = (fiches: readonly FicheEnDouble[]): FicheEnDouble | null =>
  fiches.reduce<FicheEnDouble | null>(
    (gardee, fiche) =>
      gardee === null || aGarderPlutotQue(fiche, gardee) ? fiche : gardee,
    null,
  )

const fichesDeLaSeparation = (
  separation: Separation,
): readonly BeneficiaireId[] => [
  ...separation.liee,
  ...separation.deliees.flat(),
]

const couvreExactement =
  (separation: Separation) =>
  (groupe: GroupeDeDoublons): boolean => {
    const fiches = fichesDeLaSeparation(separation)

    return (
      new Set(fiches).size === fiches.length &&
      fiches.length === groupe.fiches.length &&
      groupe.fiches.every((fiche) => fiches.includes(fiche.id))
    )
  }

const separationIncoherente = (
  groupes: readonly GroupeDeDoublons[],
  separations: readonly Separation[],
): SeparationIncoherente | null => {
  const incoherente = separations.find(
    (separation) => !groupes.some(couvreExactement(separation)),
  )

  return incoherente === undefined
    ? null
    : {
        _tag: 'SeparationIncoherente',
        fiches: fichesDeLaSeparation(incoherente),
      }
}

const fichesCitees =
  (groupe: GroupeDeDoublons) =>
  (ids: readonly BeneficiaireId[]): readonly FicheEnDouble[] =>
    groupe.fiches.filter((fiche) => ids.includes(fiche.id))

const personnesDu =
  (separations: readonly Separation[]) =>
  (groupe: GroupeDeDoublons): Personnes => {
    const separation = separations.find((candidate) =>
      couvreExactement(candidate)(groupe),
    )

    return separation === undefined
      ? { liee: groupe.fiches, deliees: [] }
      : {
          liee: fichesCitees(groupe)(separation.liee),
          deliees: separation.deliees.map(fichesCitees(groupe)),
        }
  }

const fusionDe =
  (groupe: GroupeDeDoublons) =>
  (fiches: readonly FicheEnDouble[]): readonly FusionPrevue[] => {
    const destination = ficheAGarder(fiches)

    return destination === null || fiches.length < 2
      ? []
      : [
          {
            mediateurId: groupe.mediateurId,
            destinationId: destination.id,
            sourceIds: fiches
              .filter((fiche) => fiche.id !== destination.id)
              .map((fiche) => fiche.id),
          },
        ]
  }

const releveDes =
  (separations: readonly Separation[]) =>
  (groupes: readonly GroupeDeDoublons[]): ReleveDesDoublons => {
    const parGroupe = groupes.map((groupe) => ({
      groupe,
      personnes: personnesDu(separations)(groupe),
    }))
    const fusions = parGroupe.flatMap(({ groupe, personnes }) =>
      [personnes.liee, ...personnes.deliees].flatMap(fusionDe(groupe)),
    )

    return {
      groupes: groupes.length,
      fichesFusionnees: fusions.reduce(
        (total, fusion) => total + fusion.sourceIds.length,
        0,
      ),
      fusions,
      deliaisons: parGroupe.flatMap(({ personnes }) =>
        personnes.deliees
          .map(ficheAGarder)
          .filter((fiche) => fiche !== null)
          .map((fiche) => fiche.id),
      ),
    }
  }

const enSuite = <T, E>(
  elements: readonly T[],
  ecrire: (element: T) => Promise<Result<unknown, E>>,
): Promise<Result<unknown, E>> =>
  elements.reduce<Promise<Result<unknown, E>>>(
    async (precedentes, element) => {
      const acquises = await precedentes
      return acquises.success ? ecrire(element) : acquises
    },
    Promise.resolve(success(undefined)),
  )

export const fusionnerLesFichesLieesEnDouble =
  ({
    lireLesGroupesDeDoublons,
    fusionnerUneFiche,
    delierUneFiche,
  }: FusionnerLesFichesLieesEnDoublePorts) =>
  async ({
    simuler,
    separations,
    maintenant,
  }: {
    readonly simuler: boolean
    readonly separations: readonly Separation[]
    readonly maintenant: Date
  }): Promise<Result<ReleveDesDoublons, EchecDeFusionnerLesDoublons>> => {
    const groupes = await lireLesGroupesDeDoublons()

    if (!groupes.success) return groupes

    const incoherente = separationIncoherente(groupes.data, separations)

    if (incoherente !== null) return failure(incoherente)

    const releve = releveDes(separations)(groupes.data)

    if (simuler) return success(releve)

    const fusions = await enSuite(
      releve.fusions.flatMap(({ mediateurId, destinationId, sourceIds }) =>
        sourceIds.map((sourceId) => ({ sourceId, destinationId, mediateurId })),
      ),
      (fusion) => fusionnerUneFiche({ ...fusion, maintenant }),
    )

    if (!fusions.success) return fusions

    const deliaisons = await enSuite(releve.deliaisons, (id) =>
      delierUneFiche({ id, maintenant }),
    )

    return deliaisons.success ? success(releve) : deliaisons
  }
