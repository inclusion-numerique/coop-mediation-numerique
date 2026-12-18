import { z } from 'zod'
import { TexteCourt } from '@/libraries/saisie'
import {
  ActiviteDeCoordinationId,
  type Choix,
  type ChoixMultiples,
  choixMultiplesDe,
  DateDActivite,
  DureeEnMinutes,
  EchelonTerritorial,
  Effectif,
  Initiative,
  intervenantsDe,
  NatureDePartenariat,
  NomDeLActivite,
  NomDeStructure,
  NotesSaisies,
  notesDe,
  Organisateur,
  Precision,
  structuresPartenairesDe,
  TagId,
  ThematiqueDAnimation,
  TypeDAnimation,
  TypeDEvenement,
  TypeDeStructurePartenaire,
} from '../../../domain'
import type { SaisieDeCoordination } from '../domain'

const NOMBRE_MAXIMAL_DE_TAGS = 100
const NOMBRE_MAXIMAL_DE_CHOIX = 100
const NOMBRE_MAXIMAL_DE_STRUCTURES_PARTENAIRES = 100
const EFFECTIF_MAXIMAL = 1_000_000

const AUTRE = z.literal('Autre')

const avecAutre = <S extends z.ZodType>(valeur: S) => z.union([valeur, AUTRE])

const texte = TexteCourt.nullish()

const commun = {
  id: z.guid().nullish(),
  date: DateDActivite.schema,
  tags: z.array(z.guid()).max(NOMBRE_MAXIMAL_DE_TAGS).default([]),
  notes: NotesSaisies,
}

const effectif = z.coerce
  .number<number>()
  .int('Veuillez renseigner un nombre entier')
  .min(0, 'Le nombre doit être positif')
  .max(EFFECTIF_MAXIMAL, 'Le nombre ne doit pas dépasser 1 000 000')

const AnimationSaisie = z.object({
  ...commun,
  type: z.literal('Animation'),
  duree: DureeEnMinutes.schema,
  typeAnimation: avecAutre(TypeDAnimation.schema),
  typeAnimationAutre: texte,
  thematiquesAnimation: z
    .array(avecAutre(ThematiqueDAnimation.schema))
    .max(NOMBRE_MAXIMAL_DE_CHOIX),
  thematiqueAnimationAutre: texte,
  initiative: Initiative.schema.nullish(),
  mediateurs: effectif.nullish(),
  structures: effectif.nullish(),
  autresActeurs: effectif.nullish(),
})

const EvenementSaisi = z.object({
  ...commun,
  type: z.literal('Evenement'),
  nom: texte,
  participants: effectif,
  typeEvenement: avecAutre(TypeDEvenement.schema),
  typeEvenementAutre: texte,
  organisateurs: z
    .array(avecAutre(Organisateur.schema))
    .max(NOMBRE_MAXIMAL_DE_CHOIX),
  organisateurAutre: texte,
  echelonTerritorial: EchelonTerritorial.schema.nullish(),
})

const PartenariatSaisi = z.object({
  ...commun,
  type: z.literal('Partenariat'),
  nom: texte,
  naturePartenariat: z
    .array(avecAutre(NatureDePartenariat.schema))
    .max(NOMBRE_MAXIMAL_DE_CHOIX),
  naturePartenariatAutre: texte,
  echelonTerritorial: EchelonTerritorial.schema.nullish(),
  structuresPartenaires: z
    .array(
      z.object({
        nom: TexteCourt,
        type: avecAutre(TypeDeStructurePartenaire.schema),
        typeAutre: texte,
      }),
    )
    .max(NOMBRE_MAXIMAL_DE_STRUCTURES_PARTENAIRES),
})

type Contexte = z.core.$RefinementCtx

const signaler = (
  contexte: Contexte,
  chemin: readonly (string | number)[],
  message: string,
): null => {
  contexte.addIssue({ code: 'custom', path: [...chemin], message })
  return null
}

const precisionSaisie = (autre: string | null | undefined): Precision | null =>
  Precision.safe(autre ?? '')

const choixSaisi = <V>(
  contexte: Contexte,
  chemin: readonly (string | number)[],
  message: string,
  valeur: V | 'Autre',
  autre: string | null | undefined,
): Choix<V> | null => {
  if (valeur !== 'Autre') {
    return { _tag: 'Liste', valeur }
  }
  const precision = precisionSaisie(autre)
  return precision === null
    ? signaler(contexte, chemin, message)
    : { _tag: 'Autre', precision }
}

const choixMultiplesSaisis = <V>(
  contexte: Contexte,
  champ: string,
  messages: { readonly aucun: string; readonly autre: string },
  valeurs: readonly (V | 'Autre')[],
  autre: string | null | undefined,
): ChoixMultiples<V> | null => {
  const avecAutre = valeurs.includes('Autre')
  const precision = avecAutre ? precisionSaisie(autre) : null
  if (avecAutre && precision === null) {
    return signaler(contexte, [`${champ}Autre`], messages.autre)
  }
  const choix = choixMultiplesDe({
    valeurs: valeurs.filter((valeur): valeur is V => valeur !== 'Autre'),
    autre: precision,
  })
  return choix.success
    ? choix.data
    : signaler(contexte, [champ], messages.aucun)
}

const nomSaisi = (nom: string | null | undefined): NomDeLActivite | null =>
  NomDeLActivite.safe(nom ?? '')

const communSaisi = (saisie: {
  readonly id?: string | null | undefined
  readonly date: DateDActivite
  readonly tags: readonly string[]
  readonly notes?: string | null | undefined
}) => ({
  id: saisie.id == null ? null : ActiviteDeCoordinationId(saisie.id),
  date: saisie.date,
  tags: saisie.tags.map(TagId),
  notes: notesDe(saisie.notes),
})

const animationSaisie = (
  saisie: z.output<typeof AnimationSaisie>,
  contexte: Contexte,
): SaisieDeCoordination | null => {
  const typeDAnimation = choixSaisi(
    contexte,
    ['typeAnimationAutre'],
    'Veuillez préciser le type d’animation',
    saisie.typeAnimation,
    saisie.typeAnimationAutre,
  )
  const thematiques = choixMultiplesSaisis(
    contexte,
    'thematiqueAnimation',
    {
      aucun: 'Veuillez renseigner au moins une thématique d’animation',
      autre: 'Veuillez préciser la thématique d’animation',
    },
    saisie.thematiquesAnimation,
    saisie.thematiqueAnimationAutre,
  )
  const intervenants = intervenantsDe({
    mediateurs: Effectif(saisie.mediateurs ?? 0),
    structures: Effectif(saisie.structures ?? 0),
    autresActeurs: Effectif(saisie.autresActeurs ?? 0),
  })
  if (!intervenants.success) {
    signaler(
      contexte,
      ['mediateurs'],
      'Veuillez renseigner au moins un médiateur, une structure ou un autre acteur',
    )
  }
  const enErreur =
    // Stryker disable next-line ConditionalExpression,LogicalOperator: une saisie en erreur a déjà fait échouer la validation
    typeDAnimation === null || thematiques === null || !intervenants.success
  // Stryker disable next-line ConditionalExpression: une saisie en erreur a déjà fait échouer la validation
  return enErreur
    ? null
    : {
        ...communSaisi(saisie),
        _tag: 'Animation',
        duree: saisie.duree,
        typeDAnimation,
        thematiques,
        initiative: saisie.initiative ?? null,
        intervenants: intervenants.data,
      }
}

const evenementSaisi = (
  saisie: z.output<typeof EvenementSaisi>,
  contexte: Contexte,
): SaisieDeCoordination | null => {
  const typeDEvenement = choixSaisi(
    contexte,
    ['typeEvenementAutre'],
    'Veuillez préciser le type d’événement',
    saisie.typeEvenement,
    saisie.typeEvenementAutre,
  )
  const organisateurs = choixMultiplesSaisis(
    contexte,
    'organisateur',
    {
      aucun: 'Veuillez renseigner au moins un organisateur',
      autre: 'Veuillez préciser l’organisateur',
    },
    saisie.organisateurs,
    saisie.organisateurAutre,
  )
  // Stryker disable next-line ConditionalExpression,LogicalOperator: une saisie en erreur a déjà fait échouer la validation
  return typeDEvenement === null || organisateurs === null
    ? null
    : {
        ...communSaisi(saisie),
        _tag: 'Evenement',
        nom: nomSaisi(saisie.nom),
        typeDEvenement,
        organisateurs,
        echelon: saisie.echelonTerritorial ?? null,
        participants: Effectif(saisie.participants),
      }
}

const partenariatSaisi = (
  saisie: z.output<typeof PartenariatSaisi>,
  contexte: Contexte,
): SaisieDeCoordination | null => {
  const natures = choixMultiplesSaisis(
    contexte,
    'naturePartenariat',
    {
      aucun: 'Veuillez renseigner au moins une nature de partenariat',
      autre: 'Veuillez préciser la nature du partenariat',
    },
    saisie.naturePartenariat,
    saisie.naturePartenariatAutre,
  )
  const structures = saisie.structuresPartenaires.flatMap((structure, rang) => {
    const nom = NomDeStructure.safe(structure.nom)
    const type = choixSaisi(
      contexte,
      ['structuresPartenaires', rang, 'typeAutre'],
      'Veuillez préciser le type de structure',
      structure.type,
      structure.typeAutre,
    )
    if (nom === null) {
      signaler(
        contexte,
        ['structuresPartenaires', rang, 'nom'],
        'Veuillez renseigner le nom de la structure partenaire',
      )
    }
    // Stryker disable next-line ConditionalExpression,LogicalOperator: une saisie en erreur a déjà fait échouer la validation
    return nom === null || type === null ? [] : [{ nom, type }]
  })
  const structuresPartenaires = structuresPartenairesDe(structures)
  if (!structuresPartenaires.success) {
    signaler(
      contexte,
      ['structuresPartenaires'],
      'Au moins une structure partenaire est requise',
    )
  }
  // Stryker disable next-line ConditionalExpression,LogicalOperator: une saisie en erreur a déjà fait échouer la validation
  return natures === null || !structuresPartenaires.success
    ? null
    : {
        ...communSaisi(saisie),
        _tag: 'Partenariat',
        nom: nomSaisi(saisie.nom),
        natures,
        structuresPartenaires: structuresPartenaires.data,
        echelon: saisie.echelonTerritorial ?? null,
      }
}

export const EnregistrerUneActiviteDeCoordinationValidation = z
  .discriminatedUnion('type', [
    AnimationSaisie,
    EvenementSaisi,
    PartenariatSaisi,
  ])
  .transform((saisie, contexte): SaisieDeCoordination => {
    if (saisie.type === 'Animation') {
      return animationSaisie(saisie, contexte) ?? z.NEVER
    }
    const resultat =
      saisie.type === 'Evenement'
        ? evenementSaisi(saisie, contexte)
        : partenariatSaisi(saisie, contexte)
    return resultat ?? z.NEVER
  })

export type SaisieDUneActiviteDeCoordination = z.input<
  typeof EnregistrerUneActiviteDeCoordinationValidation
>
