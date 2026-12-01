import { describe, expect, it } from 'vitest'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { EchecTechnique, failure, success } from '@/libraries/result'
import type { FicheEnDouble, GroupeDeDoublons, Separation } from './doublons'
import { fusionnerLesFichesLieesEnDouble } from './fusionner-les-fiches-liees-en-double'
import type { FusionnerLesFichesLieesEnDoublePorts } from './ports'

const maintenant = new Date('2026-12-01T10:00:00.000Z')
const mediateurId = MediateurId('b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b')

const ancienne = BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301')
const recente = BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3302')
const suivie = BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3303')
const etrangere = BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3304')

const fiche = (
  id: BeneficiaireId,
  accompagnements: number,
  creation: string,
): FicheEnDouble => ({ id, accompagnements, creation: new Date(creation) })

const groupe = (fiches: readonly FicheEnDouble[]): GroupeDeDoublons => ({
  mediateurId,
  rdvUserId: RdvUserId(200),
  fiches,
})

const troisFiches = groupe([
  fiche(ancienne, 1, '2025-01-01'),
  fiche(suivie, 4, '2026-01-01'),
  fiche(recente, 0, '2026-06-01'),
])

const ports = (
  groupes: readonly GroupeDeDoublons[],
): FusionnerLesFichesLieesEnDoublePorts => ({
  lireLesGroupesDeDoublons: async () => success(groupes),
  fusionnerUneFiche: async () => success(undefined),
  delierUneFiche: async () => success(undefined),
})

const fusionner = (
  groupes: readonly GroupeDeDoublons[],
  separations: readonly Separation[] = [],
) =>
  fusionnerLesFichesLieesEnDouble(ports(groupes))({
    simuler: false,
    separations,
    maintenant,
  })

describe('fusionner les fiches liées en double', () => {
  it('garde la fiche qui a le plus d’accompagnements et y fusionne les autres', async () => {
    expect(await fusionner([troisFiches])).toEqual(
      success({
        groupes: 1,
        fichesFusionnees: 2,
        fusions: [
          {
            mediateurId,
            destinationId: suivie,
            sourceIds: [ancienne, recente],
          },
        ],
        deliaisons: [],
      }),
    )
  })

  it('garde la plus ancienne à nombre d’accompagnements égal', async () => {
    expect(
      await fusionner([
        groupe([
          fiche(recente, 2, '2026-06-01'),
          fiche(ancienne, 2, '2025-01-01'),
        ]),
      ]),
    ).toMatchObject(
      success({
        fusions: [
          { mediateurId, destinationId: ancienne, sourceIds: [recente] },
        ],
      }),
    )
  })

  it('délie les personnes distinctes de l’usager, après avoir fusionné les fiches de chacune', async () => {
    expect(
      await fusionner(
        [troisFiches],
        [{ liee: [recente], deliees: [[ancienne, suivie]] }],
      ),
    ).toEqual(
      success({
        groupes: 1,
        fichesFusionnees: 1,
        fusions: [
          { mediateurId, destinationId: suivie, sourceIds: [ancienne] },
        ],
        deliaisons: [suivie],
      }),
    )
  })

  it('délie toutes les fiches quand aucune n’est l’usager', async () => {
    expect(
      await fusionner(
        [troisFiches],
        [{ liee: [], deliees: [[ancienne], [suivie], [recente]] }],
      ),
    ).toMatchObject(
      success({ fusions: [], deliaisons: [ancienne, suivie, recente] }),
    )
  })

  it('refuse une séparation qui ne couvre pas exactement un groupe', async () => {
    expect(
      await fusionner(
        [troisFiches],
        [{ liee: [suivie], deliees: [[ancienne], [etrangere]] }],
      ),
    ).toEqual(
      failure({
        _tag: 'SeparationIncoherente',
        fiches: [suivie, ancienne, etrangere],
      }),
    )
  })

  it('refuse une séparation qui cite deux fois la même fiche', async () => {
    expect(
      await fusionner(
        [
          groupe([
            fiche(ancienne, 1, '2025-01-01'),
            fiche(recente, 0, '2026-06-01'),
          ]),
        ],
        [{ liee: [ancienne], deliees: [[ancienne]] }],
      ),
    ).toEqual(
      failure({ _tag: 'SeparationIncoherente', fiches: [ancienne, ancienne] }),
    )
  })

  it('n’écrit rien en simulation', async () => {
    expect(
      await fusionnerLesFichesLieesEnDouble({
        ...ports([troisFiches]),
        fusionnerUneFiche: async () =>
          failure({ _tag: 'BeneficiaireSourceIntrouvable', id: recente }),
        delierUneFiche: async () => failure(EchecTechnique('déliaison')),
      })({
        simuler: true,
        separations: [{ liee: [recente], deliees: [[ancienne, suivie]] }],
        maintenant,
      }),
    ).toMatchObject(success({ fichesFusionnees: 1, deliaisons: [suivie] }))
  })

  it('rend l’échec de la lecture des groupes', async () => {
    expect(
      await fusionnerLesFichesLieesEnDouble({
        ...ports([]),
        lireLesGroupesDeDoublons: async () =>
          failure(EchecTechnique('lecture')),
      })({ simuler: false, separations: [], maintenant }),
    ).toEqual(failure(EchecTechnique('lecture')))
  })

  it('s’arrête à la première fusion refusée', async () => {
    expect(
      await fusionnerLesFichesLieesEnDouble({
        ...ports([troisFiches]),
        fusionnerUneFiche: async ({ sourceId }) =>
          failure({ _tag: 'BeneficiaireSourceIntrouvable', id: sourceId }),
      })({ simuler: false, separations: [], maintenant }),
    ).toEqual(failure({ _tag: 'BeneficiaireSourceIntrouvable', id: ancienne }))
  })

  it('rend l’échec d’une déliaison', async () => {
    expect(
      await fusionnerLesFichesLieesEnDouble({
        ...ports([troisFiches]),
        delierUneFiche: async () => failure(EchecTechnique('déliaison')),
      })({
        simuler: false,
        separations: [{ liee: [recente], deliees: [[ancienne], [suivie]] }],
        maintenant,
      }),
    ).toEqual(failure(EchecTechnique('déliaison')))
  })
})
