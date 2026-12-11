import type { Meta, StoryObj } from '@storybook/react'
import { Siret } from '@/libraries/insee'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../../domain/employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { Rna } from '../../../../domain/rna'
import { UtilisateurId } from '../../../../domain/utilisateur-id'
import { CourrielDeLaPersonne } from '../../domain/courriel-de-la-personne'
import { NomDeLaPersonne } from '../../domain/nom-de-la-personne'
import { employeuseConsulteeAffichage } from '../presenters/employeuse-consultee.presenter'
import EmployeusePage from './EmployeusePage'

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

const meta: Meta<typeof EmployeusePage> = {
  title: 'Pages/Employeuse/Fiche d’une structure employeuse',
  component: EmployeusePage,
}

export default meta

type Story = StoryObj<typeof EmployeusePage>

export const Complete: Story = {
  name: 'Complète',
  args: {
    employeuse: employeuseConsulteeAffichage({
      employeuse,
      personnesEmployees: [
        {
          utilisateurId: UtilisateurId('00000000-0000-0000-0000-000000000001'),
          prenom: NomDeLaPersonne('Camille'),
          nom: NomDeLaPersonne('Martin'),
          nomComplet: null,
          courriel: CourrielDeLaPersonne('camille.martin@example.org'),
        },
        {
          utilisateurId: UtilisateurId('00000000-0000-0000-0000-000000000002'),
          prenom: null,
          nom: null,
          nomComplet: NomDeLaPersonne('Alex Durand'),
          courriel: CourrielDeLaPersonne('alex.durand@example.org'),
        },
      ],
    }),
  },
}

export const Minimale: Story = {
  name: 'Sans référent ni emploi',
  args: {
    employeuse: employeuseConsulteeAffichage({
      employeuse: {
        ...employeuse,
        denominationSirene: null,
        rna: null,
        contactReferent: ContactReferent(null),
      },
      personnesEmployees: [],
    }),
  },
}
