import type { Meta, StoryObj } from '@storybook/react'
import type { ComptesAdministres } from '../../domain/comptes-administres'
import AdministrationRdvspPage from './AdministrationRdvspPage'

const organisation = {
  organisation: {
    id: 12,
    name: 'Médiathèque de Villefictive',
    email: 'mediatheque@example.org',
  },
}

const derniereSynchronisation = {
  id: '00000000-0000-4000-8000-000000000101',
  started: new Date('2026-06-14T06:00:00.000Z'),
  ended: new Date('2026-06-14T06:00:12.000Z'),
  error: null,
  drift: 0,
  duration: 12,
}

const users: ComptesAdministres['users'] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Camille Exemple',
    email: 'camille.exemple@example.org',
    sante: { _tag: 'operationnel' },
    rdvAccount: {
      id: 1001,
      _count: { rdvs: 1284 },
      organisations: [organisation],
      lastSync: derniereSynchronisation,
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'Dominique Essai',
    email: 'dominique.essai@example.org',
    sante: { _tag: 'operationnel' },
    rdvAccount: {
      id: 1002,
      _count: { rdvs: 37 },
      organisations: [organisation, organisation],
      lastSync: { ...derniereSynchronisation, drift: 4 },
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Claude Fictif',
    email: 'claude.fictif@example.org',
    sante: { _tag: 'enErreur', message: 'Jeton révoqué' },
    rdvAccount: {
      id: 1003,
      _count: { rdvs: 5 },
      organisations: [organisation],
      lastSync: { ...derniereSynchronisation, error: 'Jeton révoqué' },
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    name: 'Andrea Modèle',
    email: 'andrea.modele@example.org',
    sante: {
      _tag: 'deconnecteParUtilisateur',
      quand: new Date('2026-06-01T08:00:00.000Z'),
    },
    rdvAccount: {
      id: 1004,
      _count: { rdvs: 0 },
      organisations: [],
      lastSync: null,
    },
  },
]

const meta: Meta<typeof AdministrationRdvspPage> = {
  title: 'Pages/RDV Service Public/Administration des comptes',
  component: AdministrationRdvspPage,
}

export default meta

type Story = StoryObj<typeof AdministrationRdvspPage>

export const ComptesConnectes: Story = {
  name: 'Comptes connectés',
  args: { data: { users, rdvs: { total: 1326 } } },
}

export const AucunCompte: Story = {
  name: 'Aucun compte',
  args: { data: { users: [], rdvs: { total: 0 } } },
}
