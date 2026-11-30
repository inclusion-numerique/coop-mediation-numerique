import { describe, expect, it } from 'vitest'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { ChampsPartages } from '@/features/beneficiaire/domain/champs-partages'
import { Email } from '@/features/beneficiaire/domain/email'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { EchecTechnique, failure, success } from '@/libraries/result'
import { Telephone } from '@/libraries/telephone'
import type { FicheAAligner, UsagerPourAlignement } from './alignement'
import { alignerLesFichesLiees } from './aligner-les-fiches-liees'
import type { AlignerLesFichesLieesPorts } from './ports'

const maintenant = new Date('2026-11-30T10:00:00.000Z')
const luLe = new Date('2026-11-20T10:00:00.000Z')

const champs: ChampsPartages = {
  prenom: Prenom('Jean'),
  nom: Nom('Dupont'),
  telephone: Telephone('+33611111111'),
  email: Email('jean.dupont@example.com'),
  anneeNaissance: null,
  residence: null,
}

const fiche = (
  surcharge: Partial<ChampsPartages>,
  modifieeLe: Date,
): FicheAAligner => ({
  id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'),
  mediateurId: MediateurId('b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b'),
  rdvUserId: RdvUserId(200),
  champs: { ...champs, ...surcharge },
  modifieeLe,
})

const usager: UsagerPourAlignement = {
  rdvUserId: RdvUserId(200),
  champs: { ...champs, telephone: Telephone('+33622222222') },
  estUnProche: false,
  luLe,
}

const ports = (
  fiches: readonly FicheAAligner[],
): AlignerLesFichesLieesPorts => ({
  lireUnePageDeFiches: async () => success(fiches),
  lireLesUsagers: async () => success([usager]),
  mettreAJourLaFiche: async () => success(undefined),
  communeDeLAdresse: async () => success(null),
})

const aucun = {
  prenom: 0,
  nom: 0,
  telephone: 0,
  email: 0,
  anneeNaissance: 0,
  residence: 0,
}

const plusAncienneQueLaLecture = new Date('2026-11-19T10:00:00.000Z')
const plusRecenteQueLaLecture = new Date('2026-11-21T10:00:00.000Z')

describe('aligner les fiches liées sur leur usager externe', () => {
  it('reprend la valeur de RDV dans une fiche plus ancienne que la dernière lecture de l’usager', async () => {
    expect(
      await alignerLesFichesLiees(ports([fiche({}, plusAncienneQueLaLecture)]))(
        {
          simuler: false,
          taille: 2,
          maintenant,
        },
      ),
    ).toEqual(
      success({
        fiches: 1,
        fichesModifiees: 1,
        versLaCoop: { ...aucun, telephone: 1 },
        versRdv: aucun,
      }),
    )
  })

  it('garde une fiche plus récente, dont l’écart partira vers RDV', async () => {
    expect(
      await alignerLesFichesLiees(ports([fiche({}, plusRecenteQueLaLecture)]))({
        simuler: false,
        taille: 2,
        maintenant,
      }),
    ).toEqual(
      success({
        fiches: 1,
        fichesModifiees: 0,
        versLaCoop: aucun,
        versRdv: { ...aucun, telephone: 1 },
      }),
    )
  })

  it('ne compte pas vers RDV l’année de naissance, qui n’y est jamais envoyée', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([
          fiche(
            {
              telephone: Telephone('+33622222222'),
              anneeNaissance: AnneeNaissance(maintenant)(1990),
            },
            plusRecenteQueLaLecture,
          ),
        ]),
      })({ simuler: false, taille: 2, maintenant }),
    ).toMatchObject(success({ versRdv: aucun }))
  })

  it('ne compte pas un nom qui ne diffère que par la casse ou les accents', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([
          fiche(
            { nom: Nom('DUPONT'), telephone: Telephone('+33622222222') },
            plusAncienneQueLaLecture,
          ),
        ]),
      })({ simuler: false, taille: 2, maintenant }),
    ).toMatchObject(success({ versLaCoop: aucun, versRdv: aucun }))
  })

  it('n’écrit rien en simulation', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({}, plusAncienneQueLaLecture)]),
        mettreAJourLaFiche: async () => failure(EchecTechnique('écriture')),
      })({ simuler: true, taille: 2, maintenant }),
    ).toMatchObject(success({ fichesModifiees: 1 }))
  })

  it('ne touche pas une fiche dont l’usager n’est plus connu', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({}, plusAncienneQueLaLecture)]),
        lireLesUsagers: async () => success([]),
      })({ simuler: false, taille: 2, maintenant }),
    ).toEqual(
      success({
        fiches: 1,
        fichesModifiees: 0,
        versLaCoop: aucun,
        versRdv: aucun,
      }),
    )
  })

  it('rend l’échec de l’écriture d’une fiche', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({}, plusAncienneQueLaLecture)]),
        mettreAJourLaFiche: async () => failure(EchecTechnique('écriture')),
      })({ simuler: false, taille: 2, maintenant }),
    ).toEqual(failure(EchecTechnique('écriture')))
  })
})
