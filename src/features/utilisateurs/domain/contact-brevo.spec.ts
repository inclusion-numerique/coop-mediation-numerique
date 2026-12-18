import { describe, expect, it } from 'vitest'
import {
  contactASynchroniser,
  SANS_CONTRAT,
  SituationDansLeDispositif,
  situationDansLeDispositif,
} from './contact-brevo'
import { Dispositif } from './dispositif'
import { UtilisateurId } from './identifiants/utilisateur-id'
import { AdresseCourriel } from './identite/adresse-courriel'

describe('situation d’un inscrit dans le dispositif', () => {
  it.each<{
    cas: string
    dispositif: Dispositif
    coordinateurDeclare: boolean
    situation: string
  }>([
    {
      cas: 'ignore une déclaration de coordinateur hors dispositif',
      dispositif: Dispositif('HorsDispositif'),
      coordinateurDeclare: true,
      situation: 'HorsDispositif',
    },
    {
      cas: 'reconnaît un conseiller numérique',
      dispositif: Dispositif('ConseillerNumerique'),
      coordinateurDeclare: false,
      situation: 'ConseillerNumerique',
    },
    {
      cas: 'reconnaît un coordinateur déclaré dans le dispositif',
      dispositif: Dispositif('ConseillerNumerique'),
      coordinateurDeclare: true,
      situation: 'CoordinateurDuDispositif',
    },
  ])('$cas', ({ dispositif, coordinateurDeclare, situation }) => {
    expect(situationDansLeDispositif(dispositif, coordinateurDeclare)).toBe(
      situation,
    )
  })
})

describe('contact à synchroniser', () => {
  it('retire de la liste un inscrit qui ne tient plus aucun rôle', () => {
    expect(
      contactASynchroniser({
        id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f'),
        courriel: AdresseCourriel('jeanne@example.com'),
        prenom: null,
        nom: null,
        telephone: null,
        rattachements: { _tag: 'aucun' },
        dispositif: SituationDansLeDispositif('HorsDispositif'),
        contrat: SANS_CONTRAT,
      }),
    ).toEqual({ _tag: 'ARetirer', courriel: 'jeanne@example.com' })
  })
})
