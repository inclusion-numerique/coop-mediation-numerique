import { After, Given, setDefaultTimeout } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'

setDefaultTimeout(60_000)

const tracked = {
  contrats: new Set<number>(),
  affectations: new Set<number>(),
  personnes: new Set<number>(),
  employeuses: new Set<number>(),
  utilisateurs: new Set<string>(),
}

export const seedUtilisateur = async (): Promise<string> => {
  const { id } = await prismaClient.user.create({
    data: { email: `employeuse-${v4()}@test.local`, isFixture: true },
    select: { id: true },
  })
  tracked.utilisateurs.add(id)
  return id
}

export const seedEmployeuseMain = async (
  nom: string,
  siret?: string,
): Promise<number> => {
  const { id } = await prismaClient.structureAdministrativeMain.create({
    data: {
      denominationAntenne: nom,
      ...(siret === undefined ? {} : { siret }),
    },
    select: { id: true },
  })
  tracked.employeuses.add(id)
  return id
}

export const seedFicheDuSiret = async ({
  siret,
  denominationAntenne,
  denominationSirene,
}: {
  readonly siret: string
  readonly denominationAntenne: string | null
  readonly denominationSirene: string
}): Promise<number> => {
  const { id } = await prismaClient.structureAdministrativeMain.create({
    data: { siret, denominationAntenne, denominationSirene },
    select: { id: true },
  })
  tracked.employeuses.add(id)
  return id
}

export const desactiverAffectations = async (
  employeuseId: number,
): Promise<void> => {
  await prismaClient.personneAffectationEmploiMain.updateMany({
    where: { structureAdministrativeId: employeuseId },
    data: { estActive: false },
  })
}

export const supprimerEmployeuseMain = async (
  employeuseId: number,
): Promise<void> => {
  await prismaClient.structureAdministrativeMain.update({
    where: { id: employeuseId },
    data: { deletedAt: new Date() },
  })
}

export const affectationsDe = async (
  userId: string,
): Promise<
  { structureAdministrativeId: number; source: string; estActive: boolean }[]
> =>
  prismaClient.personneAffectationEmploiMain.findMany({
    where: { personne: { coopId: userId } },
    select: {
      structureAdministrativeId: true,
      source: true,
      estActive: true,
    },
    orderBy: { id: 'asc' },
  })

const personneDe = async (userId: string): Promise<number> => {
  const existante = await prismaClient.personneMain.findUnique({
    where: { coopId: userId },
    select: { id: true },
  })
  if (existante) {
    return existante.id
  }

  const { id } = await prismaClient.personneMain.create({
    data: { coopId: userId },
    select: { id: true },
  })
  tracked.personnes.add(id)
  return id
}

export const seedAffectation = async ({
  userId,
  employeuseId,
  source,
  active = true,
  enregistreeLe,
}: {
  userId: string
  employeuseId: number
  source: string
  active?: boolean
  enregistreeLe?: Date
}): Promise<void> => {
  const personneId = await personneDe(userId)
  const { id } = await prismaClient.personneAffectationEmploiMain.create({
    data: {
      personneId,
      structureAdministrativeId: employeuseId,
      source,
      estActive: active,
      ...(enregistreeLe === undefined ? {} : { createdAt: enregistreeLe }),
    },
    select: { id: true },
  })
  tracked.affectations.add(id)
}

export const seedContrat = async ({
  userId,
  employeuseId,
  debut,
  fin,
  rupture = null,
}: {
  userId: string
  employeuseId: number
  debut: Date | null
  fin: Date | null
  rupture?: Date | null
}): Promise<void> => {
  const personneId = await personneDe(userId)
  const { id } = await prismaClient.contratMain.create({
    data: {
      personneId,
      structureId: employeuseId,
      dateDebut: debut,
      dateFin: fin,
      dateRupture: rupture,
    },
    select: { id: true },
  })
  tracked.contrats.add(id)
}

const vider = <T>(ids: Set<T>): T[] => {
  const valeurs = [...ids]
  ids.clear()
  return valeurs
}

After(async () => {
  const utilisateurs = vider(tracked.utilisateurs)
  const dePersonneDeTest = { personne: { coopId: { in: utilisateurs } } }

  await prismaClient.contratMain.deleteMany({ where: dePersonneDeTest })
  await prismaClient.personneAffectationEmploiMain.deleteMany({
    where: dePersonneDeTest,
  })
  await prismaClient.personneMain.deleteMany({
    where: { coopId: { in: utilisateurs } },
  })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: { in: vider(tracked.employeuses) } },
  })
  await prismaClient.user.deleteMany({ where: { id: { in: utilisateurs } } })

  tracked.contrats.clear()
  tracked.affectations.clear()
  tracked.personnes.clear()
})

type ExConseillerApresRupture = {
  readonly userId: string
  readonly mediateurId: string
  readonly personneId: number
  readonly structures: Map<string, number>
  readonly adresses: number[]
}

const apresRupture: { seme?: ExConseillerApresRupture } = {}

export const exConseillerApresRupture = (): ExConseillerApresRupture => {
  if (!apresRupture.seme) {
    throw new Error('Aucun ex-conseiller semé')
  }
  return apresRupture.seme
}

const jourFrancais = (jour: string): Date => {
  const [j, m, a] = jour.split('/')
  return new Date(`${a}-${m}-${j}`)
}

export const instantFrancais = (jour: string): Date =>
  new Date(`${jourFrancais(jour).toISOString().slice(0, 10)}T10:00:00.000Z`)

export const structureNommee = async (nom: string): Promise<number> => {
  const seme = exConseillerApresRupture()
  const existante = seme.structures.get(nom)
  if (existante !== undefined) {
    return existante
  }
  const adresse = await prismaClient.adresseMain.create({
    data: {
      codePostal: '69001',
      codeInsee: '69123',
      nomCommune: 'Lyon',
      nomVoie: `rue ${v4()}`,
    },
    select: { id: true },
  })
  seme.adresses.push(adresse.id)
  const { id } = await prismaClient.structureAdministrativeMain.create({
    data: { denominationAntenne: nom, adresseId: adresse.id },
    select: { id: true },
  })
  seme.structures.set(nom, id)
  return id
}

Given(
  /^un ex-conseiller dont le contrat chez "([^"]+)" a été rompu le (\d{2}\/\d{2}\/\d{4})$/,
  async (nom: string, rupture: string) => {
    const userId = v4()
    await prismaClient.user.create({
      data: { id: userId, email: `rupture-${userId}@test.local` },
    })
    const mediateur = await prismaClient.mediateur.create({
      data: { userId },
      select: { id: true },
    })
    const personne = await prismaClient.personneMain.create({
      data: { coopId: userId },
      select: { id: true },
    })
    apresRupture.seme = {
      userId,
      mediateurId: mediateur.id,
      personneId: personne.id,
      structures: new Map(),
      adresses: [],
    }
    await prismaClient.contratMain.create({
      data: {
        personneId: personne.id,
        structureId: await structureNommee(nom),
        dateDebut: new Date('2024-01-01'),
        dateFin: new Date('2027-12-31'),
        dateRupture: jourFrancais(rupture),
      },
    })
  },
)

Given(
  /^cet ex-conseiller toujours affecté par le dispositif à "([^"]+)"$/,
  async (nom: string) => {
    await prismaClient.personneAffectationEmploiMain.create({
      data: {
        personneId: exConseillerApresRupture().personneId,
        structureAdministrativeId: await structureNommee(nom),
        source: 'idposte',
        estActive: true,
        createdAt: new Date('2024-01-01T10:00:00.000Z'),
      },
    })
  },
)

Given(
  /^cet ex-conseiller rattaché par ProConnect à "([^"]+)" le (\d{2}\/\d{2}\/\d{4})$/,
  async (nom: string, jour: string) => {
    await prismaClient.personneAffectationEmploiMain.create({
      data: {
        personneId: exConseillerApresRupture().personneId,
        structureAdministrativeId: await structureNommee(nom),
        source: 'coop',
        estActive: true,
        createdAt: instantFrancais(jour),
      },
    })
  },
)

Given(
  /^cet ex-conseiller réembauché chez "([^"]+)" le (\d{2}\/\d{2}\/\d{4})$/,
  async (nom: string, debut: string) => {
    await prismaClient.contratMain.create({
      data: {
        personneId: exConseillerApresRupture().personneId,
        structureId: await structureNommee(nom),
        dateDebut: jourFrancais(debut),
        dateFin: new Date('2028-12-31'),
      },
    })
  },
)

Given(
  /^cet ex-conseiller a confirmé sa structure le (\d{2}\/\d{2}\/\d{4})$/,
  async (jour: string) => {
    await prismaClient.mediateur.update({
      where: { id: exConseillerApresRupture().mediateurId },
      data: { employeuseConfirmeeLe: instantFrancais(jour) },
    })
  },
)

After(async () => {
  const seme = apresRupture.seme
  delete apresRupture.seme
  if (!seme) {
    return
  }

  await prismaClient.activite.deleteMany({
    where: { mediateurId: seme.mediateurId },
  })
  await prismaClient.contratMain.deleteMany({
    where: { personneId: seme.personneId },
  })
  await prismaClient.personneAffectationEmploiMain.deleteMany({
    where: { personneId: seme.personneId },
  })
  await prismaClient.personneMain.deleteMany({ where: { id: seme.personneId } })
  await prismaClient.mutation.deleteMany({ where: { userId: seme.userId } })
  await prismaClient.mediateur.deleteMany({ where: { id: seme.mediateurId } })
  await prismaClient.user.deleteMany({ where: { id: seme.userId } })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: { in: [...seme.structures.values()] } },
  })
  await prismaClient.adresseMain.deleteMany({
    where: { id: { in: seme.adresses } },
  })
})
