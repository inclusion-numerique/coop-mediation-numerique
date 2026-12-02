import {
  Commune,
  type CommuneDeLEmployeuse,
  type DateDActivite,
  EmployeuseId,
  NomDeTag,
  type SituationDeLaDate,
  TagId,
  type TagsUtilisables,
} from '../../domain'

type TagFourni = { readonly id: string; readonly nom: string }

type AdresseFournie = {
  readonly commune: string
  readonly codePostal: string
  readonly codeInsee: string
}

type SituationFournie = {
  readonly conseillerNumerique: boolean
  readonly employeuse: {
    readonly id: number
    readonly adresse: AdresseFournie | null
  } | null
}

export const tagsUtilisablesDepuis =
  (
    tagsVisibles: (tagIds: readonly string[]) => Promise<readonly TagFourni[]>,
  ): TagsUtilisables =>
  async (tagIds) =>
    (await tagsVisibles(tagIds)).map(({ id, nom }) => ({
      id: TagId(id),
      nom: NomDeTag(nom),
    }))

export const instantDuJour = (date: DateDActivite): Date =>
  new Date(`${date}T00:00:00.000Z`)

const communeFournie = (adresse: AdresseFournie | null): Commune | null =>
  adresse === null
    ? null
    : Commune.safe({
        nom: adresse.commune,
        codePostal: adresse.codePostal,
        codeInsee: adresse.codeInsee,
      })

export const situationDeLaDateDepuis =
  (
    situationALaDate: (date: Date) => Promise<SituationFournie>,
  ): SituationDeLaDate =>
  async (date) => {
    const { conseillerNumerique, employeuse } = await situationALaDate(
      instantDuJour(date),
    )
    return {
      conseillerNumerique,
      employeuse:
        employeuse === null
          ? null
          : {
              id: EmployeuseId(employeuse.id),
              commune: communeFournie(employeuse.adresse),
            },
    }
  }

export const communeDeLEmployeuseDepuis =
  (
    adresseDeLEmployeuse: (id: number) => Promise<AdresseFournie | null>,
  ): CommuneDeLEmployeuse =>
  async (id) =>
    communeFournie(await adresseDeLEmployeuse(id))
