import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { Siret } from '@/libraries/insee'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../../domain/employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { Rna } from '../../../../domain/rna'
import type { EmployeuseListee } from '../../domain/employeuse-listee'
import { listeDesEmployeuses } from '../filtres/liste-des-employeuses.filtre'
import { barreDesEmployeuses } from '../presenters/barre-des-employeuses.presenter'
import { employeuseAffichee } from '../presenters/employeuse-affichee.presenter'
import EmployeusesListePage from './EmployeusesListePage'

const employeuse: Employeuse = {
  id: EmployeuseId(1),
  denomination: DenominationEmployeuse('Association Numérique Exemple'),
  denominationSirene: DenominationEmployeuse('ASSOCIATION NUMERIQUE EXEMPLE'),
  siret: Siret('00000000000001'),
  rna: Rna('W000000001'),
  adresse: AdresseEmployeuse({
    voie: '12 rue de la Paix',
    codePostal: '51100',
    codeInsee: '51454',
    commune: 'Reims',
  }),
  contactReferent: ContactReferent({
    prenom: 'Dominique',
    nom: 'Dupont',
    courriels: { mail_gestionnaire: 'dominique.dupont@example.org' },
    telephone: '0100000000',
  }),
  creation: new Date('2025-02-03T09:00:00.000Z'),
  modification: new Date('2026-04-15T14:30:00.000Z'),
  suppression: null,
}

const listees: EmployeuseListee[] = [
  { employeuse, personnesEmployees: 12 },
  {
    employeuse: {
      ...employeuse,
      id: EmployeuseId(2),
      denomination: DenominationEmployeuse('Commune d’Exemple'),
      siret: Siret('00000000000002'),
    },
    personnesEmployees: 0,
  },
]

const premierePage = listeDesEmployeuses.charger({}).pagination

const page = (items: EmployeuseListee[], totalItems: number) => ({
  items,
  totalItems,
  currentPage: premierePage.page,
  pageSize: premierePage.pageSize,
})

const meta: Meta<typeof EmployeusesListePage> = {
  title: 'Pages/Employeuse/Liste des structures employeuses',
  component: EmployeusesListePage,
}

export default meta

type Story = StoryObj<typeof EmployeusesListePage>

export const AvecEmployeuses: Story = {
  name: 'Avec des structures',
  args: {
    employeuses: listees.map(employeuseAffichee),
    trouvees: 240,
    barre: barreDesEmployeuses({}, page(listees, 240)),
  },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: {
    employeuses: [],
    trouvees: 0,
    barre: barreDesEmployeuses({ recherche: 'zzz' }, page([], 0)),
  },
}

export const Recherche: Story = {
  name: 'La recherche envoyée reste affichée, sans ses espaces superflus',
  tags: ['interaction'],
  args: AvecEmployeuses.args ?? {},
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(
      canvas.getByRole('searchbox', {
        name: 'Rechercher une structure employeuse',
      }),
      '  association  ',
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Rechercher' }))

    await waitFor(() =>
      expect(canvas.getByRole('searchbox')).toHaveValue('association'),
    )
  },
}
