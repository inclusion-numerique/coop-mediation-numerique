import { describe, expect, it } from 'vitest'
import { Siret } from '@/libraries/insee'
import { failure, success } from '@/libraries/result'
import { DenominationEmployeuse } from '../../../domain/denomination-employeuse'
import { EmployeuseId } from '../../../domain/employeuse-id'
import { IdentiteEmployeuse } from '../../../domain/identite-employeuse'
import {
  type ContratDeLaPersonne,
  etatDuContrat,
} from '../../../domain/rupture/rupture-sans-contrat'
import { UtilisateurId } from '../../../domain/utilisateur-id'
import type { EmployeuseDuSiret } from './employeuse-du-siret'
import { SireneIndisponible } from './errors'
import { MotifSansRattachement } from './motif-sans-rattachement'
import type { RattacherAUneEmployeusePorts } from './ports'
import { rattacherAUneEmployeuse } from './rattacher-a-une-employeuse'
import type { SourceDuRattachement } from './source-du-rattachement'

const userId = UtilisateurId('550e8400-e29b-41d4-a716-446655440000')

const maintenant = new Date('2026-12-04T10:00:00.000Z')

const rompu = (debut: string, rupture: string): ContratDeLaPersonne => ({
  debut: new Date(debut),
  etat: etatDuContrat(new Date(rupture)),
})

const siret = Siret('93429789600011')

const employeuseCreeeId = EmployeuseId(7)

const employeuseExistanteId = EmployeuseId(3)

const identiteDeLAntenne = IdentiteEmployeuse({
  siret: '93429789600011',
  denomination: 'Association des tests',
  adresse: {
    voie: '10 rue de la Bascule',
    commune: 'Nantes',
    codePostal: '44000',
    codeInsee: '44109',
  },
})

const identiteSirene = IdentiteEmployeuse({
  siret: '93429789600011',
  denomination: 'ASSOCIATION SIRENE',
  adresse: {
    voie: '1 rue du Registre',
    commune: 'Paris',
    codePostal: '75001',
    codeInsee: '75101',
  },
})

const ports: RattacherAUneEmployeusePorts = {
  lireLEtablissement: async () =>
    success({ _tag: 'Ouvert', identite: identiteSirene }),
  lireLeStatutDeConseillerNumerique: async () => ({ _tag: 'HorsPoste' }),
  lireLesEmployeusesDuSiret: async () => [],
  creerLEmployeuse: async () => employeuseCreeeId,
  enregistrerLeRattachement: async () => undefined,
}

const antenneDuSiret: RattacherAUneEmployeusePorts = {
  ...ports,
  lireLEtablissement: async () =>
    success({ _tag: 'Ouvert', identite: identiteDeLAntenne }),
}

const homonymes = (
  employeuses: readonly EmployeuseDuSiret[],
): RattacherAUneEmployeusePorts => ({
  ...antenneDuSiret,
  lireLesEmployeusesDuSiret: async () => employeuses,
})

describe('reprendre ou créer l’employeuse d’un SIRET', () => {
  it.each<{ cas: string; employeuses: readonly EmployeuseDuSiret[] }>([
    {
      cas: 'reprend l’employeuse dont l’antenne porte la dénomination de l’établissement',
      employeuses: [
        {
          _tag: 'Active',
          id: employeuseExistanteId,
          denominationAntenne: DenominationEmployeuse(
            ' association des TESTS ',
          ),
          denominationSirene: null,
        },
      ],
    },
    {
      cas: 'reprend l’employeuse dont seule la dénomination SIRENE porte le nom de l’établissement',
      employeuses: [
        {
          _tag: 'Active',
          id: employeuseExistanteId,
          denominationAntenne: null,
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
      ],
    },
    {
      cas: 'préfère l’antenne à la dénomination SIRENE',
      employeuses: [
        {
          _tag: 'Active',
          id: EmployeuseId(9),
          denominationAntenne: DenominationEmployeuse('Antenne de Rennes'),
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
        {
          _tag: 'Active',
          id: employeuseExistanteId,
          denominationAntenne: DenominationEmployeuse('Association des tests'),
          denominationSirene: null,
        },
      ],
    },
    {
      cas: 'préfère la fiche principale du SIRET à une antenne d’un autre nom',
      employeuses: [
        {
          _tag: 'Active',
          id: EmployeuseId(9),
          denominationAntenne: DenominationEmployeuse('Antenne de Rennes'),
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
        {
          _tag: 'Active',
          id: employeuseExistanteId,
          denominationAntenne: null,
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
      ],
    },
    {
      cas: 'reprend une antenne d’un autre nom quand le SIRET n’a pas de fiche principale',
      employeuses: [
        {
          _tag: 'Active',
          id: employeuseExistanteId,
          denominationAntenne: DenominationEmployeuse('Antenne de Rennes'),
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
      ],
    },
    {
      cas: 'écarte l’antenne supprimée au profit de la fiche principale qui la remplace',
      employeuses: [
        {
          _tag: 'Supprimee',
          id: EmployeuseId(9),
          denominationAntenne: DenominationEmployeuse('Association des tests'),
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
        {
          _tag: 'Active',
          id: employeuseExistanteId,
          denominationAntenne: null,
          denominationSirene: DenominationEmployeuse('Association des tests'),
        },
      ],
    },
    {
      cas: 'garde l’employeuse supprimée quand aucune fiche active ne porte son nom, plutôt que d’en recréer le doublon',
      employeuses: [
        {
          _tag: 'Active',
          id: EmployeuseId(9),
          denominationAntenne: DenominationEmployeuse('Antenne de Rennes'),
          denominationSirene: DenominationEmployeuse('Fédération des tests'),
        },
        {
          _tag: 'Supprimee',
          id: employeuseExistanteId,
          denominationAntenne: DenominationEmployeuse('Association des tests'),
          denominationSirene: null,
        },
      ],
    },
  ])('$cas', async ({ employeuses }) => {
    expect(
      await rattacherAUneEmployeuse(homonymes(employeuses))({
        userId,
        maintenant,
        source: { _tag: 'Siret', siret },
      }),
    ).toEqual(
      success({
        _tag: 'Rattachee',
        userId,
        employeuseId: employeuseExistanteId,
        employeuseCreee: null,
      }),
    )
  })

  it('crée l’antenne que les autres lignes du SIRET ne désignent pas', async () => {
    expect(
      await rattacherAUneEmployeuse(
        homonymes([
          {
            _tag: 'Active',
            id: employeuseExistanteId,
            denominationAntenne: DenominationEmployeuse('Antenne de Rennes'),
            denominationSirene: DenominationEmployeuse('Fédération des tests'),
          },
        ]),
      )({
        userId,
        maintenant,
        source: { _tag: 'Siret', siret },
      }),
    ).toEqual(
      success({
        _tag: 'Rattachee',
        userId,
        employeuseId: employeuseCreeeId,
        employeuseCreee: identiteDeLAntenne,
      }),
    )
  })

  it('crée une employeuse sans dénomination, qu’aucune ligne ne peut désigner', async () => {
    const sansDenomination = IdentiteEmployeuse({
      siret: '93429789600011',
      denomination: null,
      adresse: {
        voie: '10 rue de la Bascule',
        commune: 'Nantes',
        codePostal: '44000',
        codeInsee: '44109',
      },
    })

    expect(
      await rattacherAUneEmployeuse({
        ...homonymes([
          {
            _tag: 'Active',
            id: employeuseExistanteId,
            denominationAntenne: null,
            denominationSirene: null,
          },
        ]),
        lireLEtablissement: async () =>
          success({ _tag: 'Ouvert', identite: sansDenomination }),
      })({
        userId,
        maintenant,
        source: { _tag: 'Siret', siret },
      }),
    ).toEqual(
      success({
        _tag: 'Rattachee',
        userId,
        employeuseId: employeuseCreeeId,
        employeuseCreee: sansDenomination,
      }),
    )
  })
})

describe('rattacher à l’employeuse d’un SIRET', () => {
  it('rattache à l’identité que SIRENE décrit', async () => {
    expect(
      await rattacherAUneEmployeuse(ports)({
        userId,
        maintenant,
        source: { _tag: 'Siret', siret },
      }),
    ).toEqual(
      success({
        _tag: 'Rattachee',
        userId,
        employeuseId: employeuseCreeeId,
        employeuseCreee: identiteSirene,
      }),
    )
  })

  it('échoue quand SIRENE ne répond pas', async () => {
    expect(
      await rattacherAUneEmployeuse({
        ...ports,
        lireLEtablissement: async () => failure(SireneIndisponible()),
      })({ userId, maintenant, source: { _tag: 'Siret', siret } }),
    ).toEqual(failure({ _tag: 'SireneIndisponible' }))
  })

  it('refuse un établissement fermé', async () => {
    expect(
      await rattacherAUneEmployeuse({
        ...ports,
        lireLEtablissement: async () => success({ _tag: 'Ferme' }),
      })({ userId, maintenant, source: { _tag: 'Siret', siret } }),
    ).toEqual(failure({ _tag: 'IdentiteInexploitable' }))
  })

  it('refuse un établissement ouvert dont SIRENE ne tire aucune identité', async () => {
    expect(
      await rattacherAUneEmployeuse({
        ...ports,
        lireLEtablissement: async () =>
          success({ _tag: 'Ouvert', identite: null }),
      })({ userId, maintenant, source: { _tag: 'Siret', siret } }),
    ).toEqual(failure({ _tag: 'IdentiteInexploitable' }))
  })
})

describe('rattacher à l’employeuse déclarée par ProConnect', () => {
  it('rattache un médiateur à l’employeuse de son SIRET', async () => {
    expect(
      await rattacherAUneEmployeuse(ports)({
        userId,
        maintenant,
        source: { _tag: 'ProConnect', siret },
      }),
    ).toEqual(
      success({
        _tag: 'Rattachee',
        userId,
        employeuseId: employeuseCreeeId,
        employeuseCreee: identiteSirene,
      }),
    )
  })

  it('ne rattache rien sans SIRET', async () => {
    expect(
      await rattacherAUneEmployeuse(ports)({
        userId,
        maintenant,
        source: { _tag: 'ProConnect', siret: null },
      }),
    ).toEqual(
      success({
        _tag: 'SansRattachement',
        motif: MotifSansRattachement('SiretAbsent'),
      }),
    )
  })
})

describe.each<{ nom: string; source: SourceDuRattachement }>([
  { nom: 'déclarée par ProConnect', source: { _tag: 'ProConnect', siret } },
  { nom: 'du SIRET saisi', source: { _tag: 'Siret', siret } },
])('rattacher un conseiller numérique à l’employeuse $nom', ({ source }) => {
  it.each<{ cas: string; contrats: readonly ContratDeLaPersonne[] }>([
    {
      cas: 'sous contrat',
      contrats: [{ debut: new Date('2025-01-01'), etat: etatDuContrat(null) }],
    },
    {
      cas: 'dont la rupture est à venir',
      contrats: [rompu('2025-01-01', '2027-01-31')],
    },
    {
      cas: 'réembauché après une rupture',
      contrats: [
        rompu('2024-01-01', '2026-06-30'),
        { debut: new Date('2026-09-01'), etat: etatDuContrat(null) },
      ],
    },
  ])(
    'ne rattache pas un conseiller numérique en poste $cas, dont le dispositif fixe l’employeuse',
    async ({ contrats }) => {
      expect(
        await rattacherAUneEmployeuse({
          ...ports,
          lireLeStatutDeConseillerNumerique: async () => ({
            _tag: 'EnPoste',
            contrats,
          }),
        })({ userId, maintenant, source }),
      ).toEqual(
        success({
          _tag: 'SansRattachement',
          motif: MotifSansRattachement('ConseillerNumeriqueEnPoste'),
        }),
      )
    },
  )

  it('rattache un conseiller numérique encore compté en poste dont la rupture est passée, sans contrat actif', async () => {
    expect(
      await rattacherAUneEmployeuse({
        ...ports,
        lireLeStatutDeConseillerNumerique: async () => ({
          _tag: 'EnPoste',
          contrats: [rompu('2025-01-01', '2026-11-30')],
        }),
      })({ userId, maintenant, source }),
    ).toEqual(
      success({
        _tag: 'Rattachee',
        userId,
        employeuseId: employeuseCreeeId,
        employeuseCreee: identiteSirene,
      }),
    )
  })

  it('échoue pour un utilisateur inconnu', async () => {
    expect(
      await rattacherAUneEmployeuse({
        ...ports,
        lireLeStatutDeConseillerNumerique: async () => ({
          _tag: 'CompteInconnu',
        }),
      })({ userId, maintenant, source }),
    ).toEqual(failure({ _tag: 'UtilisateurIntrouvable' }))
  })
})
