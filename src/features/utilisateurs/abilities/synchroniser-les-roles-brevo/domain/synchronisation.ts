import type {
  AdresseCourriel,
  ContactAImporter,
  InscritDeLaListe,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import { contactASynchroniser } from '@/features/utilisateurs/domain'
import type { IdentifiantDImport } from './identifiant-d-import'

export type LectureDesInscrits = {
  readonly inscrits: readonly InscritDeLaListe[]
  readonly illisibles: readonly UtilisateurId[]
}

export type ContactsASynchroniser = {
  readonly aImporter: readonly ContactAImporter[]
  readonly aRetirer: readonly AdresseCourriel[]
}

export const contactsASynchroniser = (
  inscrits: readonly InscritDeLaListe[],
): ContactsASynchroniser => {
  const contacts = inscrits.map(contactASynchroniser)
  return {
    aImporter: contacts.flatMap((contact) =>
      contact._tag === 'AImporter' ? [contact.contact] : [],
    ),
    aRetirer: contacts.flatMap((contact) =>
      contact._tag === 'ARetirer' ? [contact.courriel] : [],
    ),
  }
}

export type EchecDeLot =
  | {
      readonly _tag: 'ImportEchoue'
      readonly courriels: readonly AdresseCourriel[]
    }
  | {
      readonly _tag: 'RetraitEchoue'
      readonly courriels: readonly AdresseCourriel[]
    }

export type LotImporte = {
  readonly contacts: readonly ContactAImporter[]
  readonly identifiant: IdentifiantDImport
}

export type BilanDeSynchronisation = {
  readonly inscrits: number
  readonly illisibles: readonly UtilisateurId[]
  readonly importes: readonly LotImporte[]
  readonly retires: readonly (readonly AdresseCourriel[])[]
  readonly echecs: readonly EchecDeLot[]
}
