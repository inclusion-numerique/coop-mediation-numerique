import type { CodeDepartement } from '@/libraries/insee'
import type { DescriptionDuTag } from './description-du-tag'
import type { MediateurId } from './mediateur-id'
import { memeNom, type NomDuTag } from './nom-du-tag'
import type { TagId } from './tag-id'

export type TagDuCoordinateur = {
  readonly id: TagId
  readonly nom: NomDuTag
  readonly description: DescriptionDuTag | null
  readonly departement: CodeDepartement | null
  readonly utilisateurs: readonly MediateurId[]
}

type TagDetenu = {
  readonly id: TagId
  readonly nom: NomDuTag
}

export type TagsDetenus = {
  readonly mediateurId: MediateurId
  readonly tags: readonly TagDetenu[]
}

export type CopieDeTag = {
  readonly mediateurId: MediateurId
  readonly nom: NomDuTag
  readonly description: DescriptionDuTag | null
  readonly departement: CodeDepartement | null
  readonly depuis: readonly TagId[]
}

export type RepriseDeTag = {
  readonly depuis: TagId
  readonly mediateurId: MediateurId
  readonly vers: TagId
}

export type Essaimage = {
  readonly copies: readonly CopieDeTag[]
  readonly reprises: readonly RepriseDeTag[]
}

type Destination = {
  readonly tag: TagDuCoordinateur
  readonly mediateurId: MediateurId
}

type EssaimageEnCours = Essaimage & {
  readonly detenus: readonly TagsDetenus[]
}

export const destinatairesDe = (
  tags: readonly TagDuCoordinateur[],
): readonly MediateurId[] => [
  ...new Set(tags.flatMap(({ utilisateurs }) => utilisateurs)),
]

const destinationsDe = (
  tags: readonly TagDuCoordinateur[],
): readonly Destination[] =>
  tags.flatMap((tag) =>
    [...new Set(tag.utilisateurs)].map((mediateurId) => ({ tag, mediateurId })),
  )

const deMemeNom =
  (mediateurId: MediateurId, nom: NomDuTag) =>
  (candidat: {
    readonly mediateurId: MediateurId
    readonly nom: NomDuTag
  }): boolean =>
    candidat.mediateurId === mediateurId && memeNom(candidat.nom, nom)

const tagDetenu = (
  detenus: readonly TagsDetenus[],
  { tag, mediateurId }: Destination,
): TagDetenu | undefined =>
  detenus
    .flatMap((detenu) =>
      detenu.tags.map((tagDuMediateur) => ({
        ...tagDuMediateur,
        mediateurId: detenu.mediateurId,
      })),
    )
    .find(deMemeNom(mediateurId, tag.nom))

const nouvelleCopie = ({ tag, mediateurId }: Destination): CopieDeTag => ({
  mediateurId,
  nom: tag.nom,
  description: tag.description,
  departement: tag.departement,
  depuis: [tag.id],
})

const copier = (
  copies: readonly CopieDeTag[],
  destination: Destination,
): readonly CopieDeTag[] => {
  const { tag, mediateurId } = destination
  const recoit = deMemeNom(mediateurId, tag.nom)

  return copies.some(recoit)
    ? copies.map((copie) =>
        recoit(copie) ? { ...copie, depuis: [...copie.depuis, tag.id] } : copie,
      )
    : [...copies, nouvelleCopie(destination)]
}

const essaimer = (
  essaimage: EssaimageEnCours,
  destination: Destination,
): EssaimageEnCours => {
  const detenu = tagDetenu(essaimage.detenus, destination)

  return detenu === undefined
    ? { ...essaimage, copies: copier(essaimage.copies, destination) }
    : {
        ...essaimage,
        reprises: [
          ...essaimage.reprises,
          {
            depuis: destination.tag.id,
            mediateurId: destination.mediateurId,
            vers: detenu.id,
          },
        ],
      }
}

export const essaimageDes = ({
  tags,
  detenus,
  partant,
}: {
  readonly tags: readonly TagDuCoordinateur[]
  readonly detenus: readonly TagsDetenus[]
  readonly partant: MediateurId | null
}): Essaimage => {
  const { copies, reprises } = destinationsDe(tags).reduce(essaimer, {
    detenus: detenus.filter(({ mediateurId }) => mediateurId !== partant),
    copies: [],
    reprises: [],
  })

  return { copies, reprises }
}
