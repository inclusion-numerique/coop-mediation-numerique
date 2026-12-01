import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  ChampPartage,
  ChampsPartages,
  Residence,
} from '@/features/beneficiaire/domain/champs-partages'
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

const champs: ChampsPartages = {
  prenom: Prenom('Jean'),
  nom: Nom('Dupont'),
  telephone: Telephone('+33611111111'),
  email: Email('jean.dupont@example.com'),
  anneeNaissance: null,
  residence: null,
}

const fiche = (surcharge: Partial<ChampsPartages>): FicheAAligner => ({
  id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'),
  mediateurId: MediateurId('b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b'),
  rdvUserId: RdvUserId(200),
  champs: { ...champs, ...surcharge },
  modifieeLe: maintenant,
})

const usager = (
  surcharge: Partial<ChampsPartages>,
  estUnProche: boolean,
): UsagerPourAlignement => ({
  rdvUserId: RdvUserId(200),
  champs: { ...champs, ...surcharge },
  estUnProche,
})

const ports = (
  fiches: readonly FicheAAligner[],
  lu: UsagerPourAlignement,
): AlignerLesFichesLieesPorts => ({
  lireUnePageDeFiches: async () => success(fiches),
  lireLesUsagers: async () => success([lu]),
  mettreAJourLaFiche: async () => success(undefined),
  communeDeLAdresse: async () => success(null),
})

const aligner = (
  surchargeDeLaFiche: Partial<ChampsPartages>,
  surchargeDeLUsager: Partial<ChampsPartages>,
) =>
  alignerLesFichesLiees(
    ports([fiche(surchargeDeLaFiche)], usager(surchargeDeLUsager, false)),
  )({ simuler: false, taille: 2, maintenant })

const aucun = {
  prenom: 0,
  nom: 0,
  telephone: 0,
  email: 0,
  anneeNaissance: 0,
  residence: 0,
}

const releveVide = {
  fiches: 0,
  fichesModifiees: 0,
  versLaCoop: aucun,
  versRdv: aucun,
}

const autreTelephone = Telephone('+33622222222')

const residence: Residence = {
  adresse: Adresse('3 rue des Lilas'),
  commune: null,
}

const fichesLues = (
  fiches: readonly FicheAAligner[],
): AlignerLesFichesLieesPorts['lireUnePageDeFiches'] => {
  const pages = new Map<BeneficiaireId | null, readonly FicheAAligner[]>([
    [null, fiches],
    [BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'), []],
  ])
  return async ({ apres }) => success(pages.get(apres) ?? [])
}

describe('aligner les fiches liées sur leur usager externe', () => {
  it('reprend le nom fiable de RDV dans une fiche au nom altéré', async () => {
    expect(
      await aligner({ prenom: Prenom('?') }, { prenom: Prenom('Jeanne') }),
    ).toEqual(
      success({
        fiches: 1,
        fichesModifiees: 1,
        versLaCoop: { ...aucun, prenom: 1 },
        versRdv: aucun,
      }),
    )
  })

  it('garde le nom fiable de la fiche face à un nom altéré chez RDV, et l’envoie à RDV', async () => {
    expect(await aligner({}, { prenom: Prenom('Mr Jean') })).toEqual(
      success({
        fiches: 1,
        fichesModifiees: 0,
        versLaCoop: aucun,
        versRdv: { ...aucun, prenom: 1 },
      }),
    )
  })

  it('ne reprend rien quand les deux noms sont altérés', async () => {
    expect(
      await aligner({ prenom: Prenom('?') }, { prenom: Prenom('Mr Jean') }),
    ).toMatchObject(success({ versLaCoop: aucun, versRdv: aucun }))
  })

  it('garde un écart entre deux valeurs fiables, qui partira vers RDV', async () => {
    expect(await aligner({}, { telephone: autreTelephone })).toEqual(
      success({
        fiches: 1,
        fichesModifiees: 0,
        versLaCoop: aucun,
        versRdv: { ...aucun, telephone: 1 },
      }),
    )
  })

  it('remplit un champ vide de la fiche', async () => {
    expect(
      await aligner({ telephone: null }, { telephone: autreTelephone }),
    ).toMatchObject(success({ versLaCoop: { ...aucun, telephone: 1 } }))
  })

  it('remplit l’année de naissance, qui ne part jamais vers RDV', async () => {
    expect(
      await aligner({}, { anneeNaissance: AnneeNaissance(maintenant)(1990) }),
    ).toMatchObject(
      success({ versLaCoop: { ...aucun, anneeNaissance: 1 }, versRdv: aucun }),
    )
  })

  it('ne reprend ni le téléphone ni l’e-mail d’un proche', async () => {
    expect(
      await alignerLesFichesLiees(
        ports(
          [fiche({ telephone: null })],
          usager({ telephone: autreTelephone }, true),
        ),
      )({ simuler: false, taille: 2, maintenant }),
    ).toMatchObject(success({ versLaCoop: aucun, versRdv: aucun }))
  })

  it('ne touche jamais une fiche d’usager supprimé', async () => {
    expect(
      await aligner(
        {
          prenom: Prenom('Usager supprimé'),
          nom: Nom('Usager supprimé'),
          telephone: null,
        },
        { telephone: autreTelephone },
      ),
    ).toMatchObject(success({ versLaCoop: aucun, versRdv: aucun }))
  })

  it('ne compte pas un nom qui ne diffère que par la casse ou les accents', async () => {
    expect(await aligner({ nom: Nom('DUPONT') }, {})).toMatchObject(
      success({ versLaCoop: aucun, versRdv: aucun }),
    )
  })

  it.each<{
    champ: ChampPartage
    coop: Partial<ChampsPartages>
    rdv: Partial<ChampsPartages>
  }>([
    { champ: 'nom', coop: { nom: Nom('X') }, rdv: {} },
    { champ: 'email', coop: { email: null }, rdv: {} },
    { champ: 'residence', coop: {}, rdv: { residence } },
  ])(
    'reprend de RDV le champ $champ vide ou altéré dans la fiche',
    async ({ champ, coop, rdv }) => {
      expect(await aligner(coop, rdv)).toMatchObject(
        success({ versLaCoop: { ...aucun, [champ]: 1 } }),
      )
    },
  )

  it.each<{
    champ: ChampPartage
    coop: Partial<ChampsPartages>
  }>([
    { champ: 'nom', coop: { nom: Nom('Durand') } },
    { champ: 'email', coop: { email: Email('autre@example.com') } },
    { champ: 'residence', coop: { residence } },
  ])(
    'compte vers RDV le champ $champ fiable que la fiche porte de différent',
    async ({ champ, coop }) => {
      expect(await aligner(coop, {})).toMatchObject(
        success({ versRdv: { ...aucun, [champ]: 1 } }),
      )
    },
  )

  it('lit les fiches page après page', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([], usager({}, false)),
        lireUnePageDeFiches: fichesLues([fiche({ prenom: Prenom('?') })]),
      })({ simuler: true, taille: 1, maintenant }),
    ).toMatchObject(success({ fiches: 1, fichesModifiees: 1 }))
  })

  it('s’arrête sur une page vide', async () => {
    expect(
      await alignerLesFichesLiees(ports([], usager({}, false)))({
        simuler: false,
        taille: 0,
        maintenant,
      }),
    ).toEqual(success(releveVide))
  })

  it('rend l’échec de la lecture des fiches', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([], usager({}, false)),
        lireUnePageDeFiches: async () => failure(EchecTechnique('lecture')),
      })({ simuler: false, taille: 2, maintenant }),
    ).toEqual(failure(EchecTechnique('lecture')))
  })

  it('rend l’échec de la lecture des usagers', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({})], usager({}, false)),
        lireLesUsagers: async () => failure(EchecTechnique('usagers')),
      })({ simuler: false, taille: 2, maintenant }),
    ).toEqual(failure(EchecTechnique('usagers')))
  })

  it('rend l’échec de la recherche de la commune', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({})], usager({ residence }, false)),
        communeDeLAdresse: async () => failure(EchecTechnique('commune')),
      })({ simuler: false, taille: 2, maintenant }),
    ).toEqual(failure(EchecTechnique('commune')))
  })

  it('n’écrit plus après l’échec d’une écriture', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports(
          [fiche({ prenom: Prenom('?') }), fiche({ prenom: Prenom('?') })],
          usager({}, false),
        ),
        mettreAJourLaFiche: async () => failure(EchecTechnique('écriture')),
      })({ simuler: false, taille: 3, maintenant }),
    ).toEqual(failure(EchecTechnique('écriture')))
  })

  it('n’écrit rien en simulation', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({ prenom: Prenom('?') })], usager({}, false)),
        mettreAJourLaFiche: async () => failure(EchecTechnique('écriture')),
      })({ simuler: true, taille: 2, maintenant }),
    ).toMatchObject(success({ fichesModifiees: 1 }))
  })

  it('ne touche pas une fiche dont l’usager n’est plus connu', async () => {
    expect(
      await alignerLesFichesLiees({
        ...ports([fiche({ prenom: Prenom('?') })], usager({}, false)),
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
        ...ports([fiche({ prenom: Prenom('?') })], usager({}, false)),
        mettreAJourLaFiche: async () => failure(EchecTechnique('écriture')),
      })({ simuler: false, taille: 2, maintenant }),
    ).toEqual(failure(EchecTechnique('écriture')))
  })
})
