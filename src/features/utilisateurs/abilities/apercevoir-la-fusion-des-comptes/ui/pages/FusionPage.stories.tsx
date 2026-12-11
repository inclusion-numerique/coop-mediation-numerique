import type { Meta, StoryObj } from '@storybook/react'
import {
  AdresseCourriel,
  NomAffiche,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import type { CompteApercu } from '../../domain'
import { communs } from '../../domain/apercu-de-fusion'
import { FusionPage } from './FusionPage'

const source: CompteApercu = {
  id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e0f'),
  nom: NomAffiche('Camille Ancien'),
  courriel: AdresseCourriel('camille.ancien@example.com'),
  etat: { _tag: 'actif' },
  contenu: {
    beneficiaires: ['b1', 'b2'],
    activites: ['a1', 'a2', 'a3'],
    structuresEmployeuses: ['s1'],
    lieuxActivite: ['l1', 'l2'],
    equipesRejointes: ['e1'],
    mediateursCoordonnes: [],
    invitationsRecues: ['ir1'],
    invitationsEnvoyees: [],
    mutations: ['m1'],
    tags: ['t1', 't2'],
  },
}

const cible: CompteApercu = {
  id: UtilisateurId('1a2b3c4d-5e6f-4708-8192-a3b4c5d6e7f8'),
  nom: NomAffiche('Camille Nouveau'),
  courriel: AdresseCourriel('camille.nouveau@example.com'),
  etat: { _tag: 'actif' },
  contenu: {
    beneficiaires: ['b2', 'b3'],
    activites: ['a4'],
    structuresEmployeuses: ['s1'],
    lieuxActivite: ['l2'],
    equipesRejointes: ['e1'],
    mediateursCoordonnes: [],
    invitationsRecues: ['ir1'],
    invitationsEnvoyees: [],
    mutations: ['m2'],
    tags: ['t2'],
  },
}

const meta: Meta<typeof FusionPage> = {
  title: 'Pages/Utilisateurs/Fusion de comptes',
  component: FusionPage,
  args: {
    cible: { id: cible.id, nom: cible.nom },
    choix: <p>Choix du compte à fusionner</p>,
    validation: <button type="button">Fusionner les comptes</button>,
  },
}

export default meta

type Story = StoryObj<typeof FusionPage>

export const AvecApercu: Story = {
  name: 'Avec aperçu de la fusion',
  args: {
    apercu: {
      source,
      cible,
      communs: communs(source.contenu, cible.contenu),
    },
  },
}

export const SansCompteChoisi: Story = {
  name: 'Sans compte choisi',
  args: { apercu: null },
}
