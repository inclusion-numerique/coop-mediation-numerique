import { Adresse, Nom } from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Meta, StoryObj } from '@storybook/react'
import { expect } from 'storybook/test'
import { IdentifiantCartographie } from '@/features/lieux-activite/domain/cartographie-nationale/ids-cartographie-nationale'
import { VisibiliteCartographie } from '@/features/lieux-activite/domain/cartographie-nationale/visibilite-cartographie'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import { RattachementId } from '@/features/lieux-activite/domain/identifiants/rattachement-id'
import { NombreDeMediateurs } from '@/features/lieux-activite/domain/nombres'
import { hrefDuLieuEnListe } from '@/features/lieux-activite/ui/presenters/href-du-lieu.presenter'
import LieuActiviteCard from '@/features/lieux-activite/ui/slots/LieuActiviteCard.slot'
import { NomAffiche } from '@/libraries/nom-affiche'
import type { LieuDuMediateurEnListe } from '../../domain'
import { MesLieuxActivitePage } from './MesLieuxActivitePage'

const lieux: LieuDuMediateurEnListe[] = [
  {
    id: RattachementId('00000000-0000-0000-0000-000000000011'),
    debut: new Date('2025-02-03T09:00:00.000Z'),
    lieuInclusion: {
      id: LieuId('00000000-0000-0000-0000-000000000001'),
      nom: Nom('Médiathèque Exemple'),
      nomUsage: null,
      adresse: Adresse({
        voie: '12 rue de la Paix',
        commune: 'Reims',
        code_postal: '51100',
        code_insee: '51454',
      }),
      adresseAPreciser: false,
      derniereModification: {
        _tag: 'ParUtilisateur',
        date: new Date('2026-04-15T14:30:00.000Z'),
        auteur: NomAffiche('Camille Martin'),
      },
      visibilite: VisibiliteCartographie('Publie'),
      identifiantCartographie: IdentifiantCartographie('exemple_1'),
      mediateurs: NombreDeMediateurs(3),
    },
  },
  {
    id: RattachementId('00000000-0000-0000-0000-000000000012'),
    debut: new Date('2024-02-03T09:00:00.000Z'),
    lieuInclusion: {
      id: LieuId('00000000-0000-0000-0000-000000000002'),
      nom: Nom('Espace numérique Exemple'),
      nomUsage: null,
      adresse: null,
      adresseAPreciser: true,
      derniereModification: {
        _tag: 'Inconnue',
        date: new Date('2024-03-01T09:00:00.000Z'),
      },
      visibilite: VisibiliteCartographie('NonPublie'),
      identifiantCartographie: null,
      mediateurs: NombreDeMediateurs(1),
    },
  },
]

const meta: Meta<typeof MesLieuxActivitePage> = {
  title: 'Pages/Lieux d’activité/Mes lieux d’activité',
  component: MesLieuxActivitePage,
  parameters: { nextjs: { navigation: { pathname: '/coop/lieux-activite' } } },
}

export default meta

type Story = StoryObj<typeof MesLieuxActivitePage>

export const AvecLieux: Story = {
  name: 'Avec des lieux',
  args: {
    lieux,
    carte: ({ id, lieuInclusion }) => (
      <LieuActiviteCard
        key={id}
        lieu={lieuInclusion}
        href={hrefDuLieuEnListe(lieuInclusion)}
        showActionButtons
      />
    ),
    visibilite: (
      <p className="fr-border fr-border-radius--8 fr-p-4v fr-mb-0">
        Ma visibilité sur la cartographie nationale
      </p>
    ),
    modaleDeRetrait: null,
  },
}

export const Vide: Story = {
  name: 'Sans lieu',
  args: { ...AvecLieux.args, lieux: [] },
}

export const EtatExplique: Story = {
  ...AvecLieux,
  name: 'L’état d’un lieu sur la cartographie s’explique sans quitter la liste',
  tags: ['interaction'],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', {
        name: /cartographie de Espace numérique Exemple$/,
      }),
    )
    await expect(canvas.getByText(/^Pour rendre visible ce lieu/)).toBeVisible()
  },
}
