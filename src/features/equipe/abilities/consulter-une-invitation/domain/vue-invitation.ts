import type {
  CoordinateurDeLEquipe,
  Courriel,
  Invitation,
  ReferenceInvitation,
} from '../../../domain'

export type VueInvitation =
  | { readonly type: 'Illisible' }
  | { readonly type: 'MauvaisDestinataire' }
  | { readonly type: 'DejaTraitee' }
  | {
      readonly type: 'EnAttente'
      readonly reference: ReferenceInvitation
      readonly coordinateur: CoordinateurDeLEquipe
      readonly tailleEquipe: number
      readonly connecte: boolean
    }

export const vueInvitation = ({
  invitation,
  session,
  coordinateur,
  tailleEquipe,
}: {
  readonly invitation: Invitation | null
  readonly session: Courriel | null
  readonly coordinateur: CoordinateurDeLEquipe | null
  readonly tailleEquipe: number
}): VueInvitation => {
  if (invitation === null || coordinateur === null) {
    return { type: 'DejaTraitee' }
  }
  if (session !== null && session !== invitation.reference.email) {
    return { type: 'MauvaisDestinataire' }
  }
  if (invitation.statut !== 'EnAttente') {
    return { type: 'DejaTraitee' }
  }

  return {
    type: 'EnAttente',
    reference: invitation.reference,
    coordinateur,
    tailleEquipe,
    connecte: session !== null,
  }
}
