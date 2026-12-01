import { describe, expect, it } from 'vitest'
import { Adresse } from '@/features/beneficiaire/domain/adresse'
import { AnneeNaissance } from '@/features/beneficiaire/domain/annee-naissance'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  ChampsPartages,
  FicheLiee,
  UsagerModifie,
} from '@/features/beneficiaire/domain/champs-partages'
import { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { Email } from '@/features/beneficiaire/domain/email'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { EchecTechnique, failure, success } from '@/libraries/result'
import { Telephone } from '@/libraries/telephone'
import { mettreAJourLesFichesLiees } from './mettre-a-jour-les-fiches-liees'
import type { MettreAJourLesFichesLieesPorts } from './ports'

const maintenant = new Date('2026-11-30T10:00:00.000Z')
const ficheModifieeLe = new Date('2026-11-29T10:00:00.000Z')

const nantes = CommuneResidence({
  commune: 'Nantes',
  codePostal: '44000',
  codeInsee: '44109',
})

const reference: ChampsPartages = {
  prenom: Prenom('Jean'),
  nom: Nom('Dupont'),
  telephone: Telephone('+33611111111'),
  email: Email('jean.dupont@example.com'),
  anneeNaissance: AnneeNaissance(maintenant)(1960),
  residence: null,
}

const fiche = (champs: Partial<ChampsPartages> = {}): FicheLiee => ({
  id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3301'),
  mediateurId: MediateurId('b6f1a6a2-3c4d-4e5f-8a9b-0c1d2e3f4a5b'),
  champs: { ...reference, ...champs },
  modifieeLe: ficheModifieeLe,
})

const usager = (
  recu: Partial<ChampsPartages>,
  surcharge: Partial<UsagerModifie> = {},
): UsagerModifie => ({
  rdvUserId: RdvUserId(200),
  estUnProche: false,
  reference,
  recu: { ...reference, ...recu },
  modifieLe: new Date('2026-11-30T09:00:00.000Z'),
  ...surcharge,
})

const ports = (
  fiches: readonly FicheLiee[],
): MettreAJourLesFichesLieesPorts => ({
  lireLesFichesLiees: async () => success(fiches),
  mettreAJourLaFiche: async () => success(undefined),
  communeDeLAdresse: async () => success(nantes),
})

const mettreAJour = (fiches: readonly FicheLiee[], modifie: UsagerModifie) =>
  mettreAJourLesFichesLiees(ports(fiches))({
    usager: modifie,
    maintenant,
  })

const misAJourAvec = (donnees: object) =>
  success({ misesAJour: [{ id: fiche().id, donnees }] })

const sansMiseAJour = success({ misesAJour: [] })

const nouveauTelephone = Telephone('+33622222222')
const telephoneDeLaCoop = Telephone('+33633333333')

describe('mettre à jour les fiches liées depuis un usager externe', () => {
  it('reprend un champ que seul RDV a changé', async () => {
    expect(
      await mettreAJour([fiche()], usager({ telephone: nouveauTelephone })),
    ).toEqual(misAJourAvec({ telephone: nouveauTelephone }))
  })

  it('reprend un nom que seul RDV a changé', async () => {
    expect(
      await mettreAJour([fiche()], usager({ nom: Nom('Durand') })),
    ).toEqual(misAJourAvec({ nom: Nom('Durand') }))
  })

  it('reprend une résidence dont seule la commune change chez RDV', async () => {
    const adresse = Adresse('3 rue des Lilas')
    const reze = CommuneResidence({
      commune: 'Rezé',
      codePostal: '44400',
      codeInsee: '44143',
    })

    expect(
      await mettreAJour(
        [fiche({ residence: { adresse, commune: nantes } })],
        usager(
          { residence: { adresse, commune: reze } },
          {
            reference: {
              ...reference,
              residence: { adresse, commune: nantes },
            },
          },
        ),
      ),
    ).toEqual(misAJourAvec({ residence: { adresse, commune: reze } }))
  })

  it('rend l’échec de la recherche de la commune', async () => {
    expect(
      await mettreAJourLesFichesLiees({
        ...ports([fiche()]),
        communeDeLAdresse: async () => failure(EchecTechnique('commune')),
      })({
        usager: usager({
          residence: { adresse: Adresse('3 rue des Lilas'), commune: null },
        }),
        maintenant,
      }),
    ).toEqual(failure(EchecTechnique('commune')))
  })

  it('rend l’échec de l’écriture d’une fiche', async () => {
    expect(
      await mettreAJourLesFichesLiees({
        ...ports([fiche()]),
        mettreAJourLaFiche: async () => failure(EchecTechnique('écriture')),
      })({ usager: usager({ telephone: nouveauTelephone }), maintenant }),
    ).toEqual(failure(EchecTechnique('écriture')))
  })

  it('ne tient pas pour changé chez RDV un nom qui ne change que de casse ou d’accents', async () => {
    expect(
      await mettreAJour([fiche({})], usager({ nom: Nom('DUPONT') })),
    ).toEqual(sansMiseAJour)
  })

  it('garde un champ que seule La Coop a changé', async () => {
    expect(
      await mettreAJour([fiche({ telephone: telephoneDeLaCoop })], usager({})),
    ).toEqual(sansMiseAJour)
  })

  it('n’écrit rien quand les deux côtés ont fait le même changement', async () => {
    expect(
      await mettreAJour(
        [fiche({ telephone: nouveauTelephone })],
        usager({ telephone: nouveauTelephone }),
      ),
    ).toEqual(sansMiseAJour)
  })

  it('donne raison à RDV dans un conflit quand sa modification est la plus récente', async () => {
    expect(
      await mettreAJour(
        [fiche({ telephone: telephoneDeLaCoop })],
        usager({ telephone: nouveauTelephone }),
      ),
    ).toEqual(misAJourAvec({ telephone: nouveauTelephone }))
  })

  it('donne raison à La Coop dans un conflit quand sa modification est la plus récente', async () => {
    expect(
      await mettreAJour(
        [fiche({ telephone: telephoneDeLaCoop })],
        usager(
          { telephone: nouveauTelephone },
          { modifieLe: new Date('2026-11-28T10:00:00.000Z') },
        ),
      ),
    ).toEqual(sansMiseAJour)
  })

  it('donne raison à La Coop dans un conflit sans date de modification, trouvé par une passe', async () => {
    expect(
      await mettreAJour(
        [fiche({ telephone: telephoneDeLaCoop })],
        usager({ telephone: nouveauTelephone }, { modifieLe: null }),
      ),
    ).toEqual(sansMiseAJour)
  })

  it('ne remplace jamais un nom fiable de la fiche par un nom altéré venu de RDV', async () => {
    expect(
      await mettreAJour([fiche()], usager({ prenom: Prenom('Mr Jean') })),
    ).toEqual(sansMiseAJour)
  })

  it('remplace un nom altéré de la fiche par un nom fiable venu de RDV, quelle que soit la date', async () => {
    expect(
      await mettreAJour(
        [fiche({ prenom: Prenom('?') })],
        usager({ prenom: Prenom('Jeanne') }, { modifieLe: null }),
      ),
    ).toEqual(misAJourAvec({ prenom: Prenom('Jeanne') }))
  })

  it('ne touche jamais une fiche d’usager supprimé', async () => {
    expect(
      await mettreAJour(
        [
          fiche({
            prenom: Prenom('Usager supprimé'),
            nom: Nom('Usager supprimé'),
          }),
        ],
        usager({ telephone: nouveauTelephone }),
      ),
    ).toEqual(sansMiseAJour)
  })

  it('ne vide jamais un champ que RDV a vidé', async () => {
    expect(await mettreAJour([fiche()], usager({ telephone: null }))).toEqual(
      sansMiseAJour,
    )
  })

  it('remplit un champ vide de la fiche que RDV vient de renseigner', async () => {
    expect(
      await mettreAJour(
        [fiche({ email: null })],
        usager({ email: Email('nouveau@example.com') }),
      ),
    ).toEqual(misAJourAvec({ email: Email('nouveau@example.com') }))
  })

  it('ne reprend ni le téléphone ni l’e-mail d’un proche, qui sont ceux de son responsable', async () => {
    expect(
      await mettreAJour(
        [fiche()],
        usager(
          {
            telephone: nouveauTelephone,
            email: Email('responsable@example.com'),
          },
          { estUnProche: true },
        ),
      ),
    ).toEqual(sansMiseAJour)
  })

  it('reprend l’année de naissance et recalcule la tranche d’âge', async () => {
    expect(
      await mettreAJour(
        [fiche()],
        usager({ anneeNaissance: AnneeNaissance(maintenant)(1990) }),
      ),
    ).toEqual(
      misAJourAvec({
        anneeNaissance: AnneeNaissance(maintenant)(1990),
        trancheAge: 'VingtCinqTrenteNeuf',
      }),
    )
  })

  it('reprend une résidence avec la commune fournie par RDV', async () => {
    expect(
      await mettreAJour(
        [fiche()],
        usager({
          residence: {
            adresse: Adresse('3 rue des Lilas, 44000 Nantes'),
            commune: nantes,
          },
        }),
      ),
    ).toEqual(
      misAJourAvec({
        residence: {
          adresse: Adresse('3 rue des Lilas, 44000 Nantes'),
          commune: nantes,
        },
      }),
    )
  })

  it('cherche la commune d’une résidence que RDV fournit sans commune', async () => {
    expect(
      await mettreAJour(
        [fiche()],
        usager({
          residence: {
            adresse: Adresse('3 rue des Lilas, 44000 Nantes'),
            commune: null,
          },
        }),
      ),
    ).toEqual(
      misAJourAvec({
        residence: {
          adresse: Adresse('3 rue des Lilas, 44000 Nantes'),
          commune: nantes,
        },
      }),
    )
  })

  it('ne tient pas pour changée chez RDV une résidence dont seule la commune apparaît', async () => {
    const adresse = Adresse('3 rue des Lilas, 44000 Nantes')

    expect(
      await mettreAJour(
        [
          fiche({
            residence: { adresse: Adresse('8 rue des Roses'), commune: null },
          }),
        ],
        usager(
          { residence: { adresse, commune: nantes } },
          {
            reference: { ...reference, residence: { adresse, commune: null } },
          },
        ),
      ),
    ).toEqual(sansMiseAJour)
  })

  it('met à jour chaque fiche liée selon sa propre date', async () => {
    const ficheRecente = {
      ...fiche({ telephone: telephoneDeLaCoop }),
      id: BeneficiaireId('3f2504e0-4f89-41d3-9a0c-0305e82c3302'),
      modifieeLe: new Date('2026-11-30T09:30:00.000Z'),
    }

    expect(
      await mettreAJour(
        [fiche({ telephone: telephoneDeLaCoop }), ficheRecente],
        usager({ telephone: nouveauTelephone }),
      ),
    ).toEqual(misAJourAvec({ telephone: nouveauTelephone }))
  })

  it('rend l’échec de la lecture des fiches liées', async () => {
    expect(
      await mettreAJourLesFichesLiees({
        ...ports([]),
        lireLesFichesLiees: async () => failure(EchecTechnique('panne')),
      })({ usager: usager({}), maintenant }),
    ).toEqual(failure(EchecTechnique('panne')))
  })
})
