import {
  Adresse,
  Contact,
  Courriel,
  DispositifProgrammesNationaux,
  FicheAccesLibre,
  FormationLabel,
  FormationsLabels,
  Frais,
  FraisACharge,
  Horaires,
  Itinerance,
  Itinerances,
  Localisation,
  ModaliteAcces,
  ModaliteAccompagnement,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Pivot,
  Presentation,
  PriseEnChargeSpecifique,
  PrisesEnChargeSpecifiques,
  PublicSpecifiquementAdresse,
  PublicsSpecifiquementAdresses,
  Service,
  Services,
  Typologie,
  Typologies,
  Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Meta, StoryObj } from '@storybook/react'
import { IdsCartographieNationale } from '@/features/lieux-activite/domain/cartographie-nationale/ids-cartographie-nationale'
import { VisibiliteCartographie } from '@/features/lieux-activite/domain/cartographie-nationale/visibilite-cartographie'
import { BanId } from '@/features/lieux-activite/domain/identifiants/ban-id'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import type { Lieu } from '@/features/lieux-activite/domain/lieu'
import {
  Actif,
  ModificationInconnue,
  ModifieParSource,
  SourceCartographie,
} from '@/features/lieux-activite/domain/registre/tracabilite'
import { provide } from '@/libraries/nextjs/injection'
import { NomAffiche } from '@/libraries/nom-affiche'
import { APPLIQUER_LES_DIFFERENCES_ACTION_KEY } from '../../action/appliquer-les-differences.key'
import { RECHERCHER_UN_ETABLISSEMENT_KEY } from '../../action/rechercher-un-etablissement.key'
import {
  type FicheDuLieu,
  NombreDActivites,
  NombreDeMediateurs,
} from '../../domain'
import { ficheAffichee } from '../presenters/fiche-du-lieu.presenter'
import { FicheDuLieuPage } from './FicheDuLieuPage'

const CREATION = new Date('2025-02-03T09:00:00.000Z')
const MODIFICATION = new Date('2026-04-15T14:30:00.000Z')

const lieuVide: Lieu = {
  id: LieuId('00000000-0000-0000-0000-000000000001'),
  fiche: {
    nom: Nom('Espace numérique Exemple'),
    pivot: null,
    adresse: Adresse({
      voie: '12 rue de la Paix',
      commune: 'Reims',
      code_postal: '51100',
    }),
    localisation: null,
    typologies: Typologies([]),
    contact: Contact({}),
    horaires: null,
    presentation: null,
    services: Services([]),
    publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([]),
    priseEnChargeSpecifique: PrisesEnChargeSpecifiques([]),
    modalitesAcces: ModalitesAcces([]),
    fraisACharge: FraisACharge([]),
    itinerance: Itinerances([]),
    dispositifProgrammesNationaux: DispositifProgrammesNationaux([]),
    formationsLabels: FormationsLabels([]),
    autresFormationsLabels: [],
    modalitesAccompagnement: ModalitesAccompagnement([]),
    ficheAccesLibre: null,
    priseRdv: null,
  },
  visibilite: VisibiliteCartographie('NonPublie'),
  idsCartographieNationale: null,
  banId: null,
  identiteSirene: { nomUsage: null, synchronisation: null },
  tracabilite: {
    creation: { date: CREATION, par: null },
    derniereModification: ModificationInconnue(MODIFICATION),
    suppression: Actif,
  },
}

const lieuComplet: Lieu = {
  ...lieuVide,
  fiche: {
    ...lieuVide.fiche,
    nom: Nom('Médiathèque Exemple'),
    pivot: Pivot('00000000000018'),
    adresse: Adresse({
      voie: '12 rue de la Paix',
      commune: 'Reims',
      code_postal: '51100',
      code_insee: '51454',
      complement_adresse: 'Premier étage',
    }),
    localisation: Localisation({ latitude: 49.2583, longitude: 4.0317 }),
    typologies: Typologies([Typologie.BIB]),
    contact: Contact({
      telephone: '+33199000000',
      courriels: [Courriel('contact@example.org')],
      site_web: [Url('https://www.example.org')],
    }),
    horaires: Horaires('Mo-Fr 09:00-12:00,14:00-18:30; Sa 08:30-12:00'),
    presentation: Presentation({
      resume: 'Un lieu pour apprendre le numérique.',
      detail:
        'La médiathèque propose des ateliers et un accompagnement individuel.',
    }),
    services: Services([
      Service.AideAuxDemarchesAdministratives,
      Service.AccesInternetEtMaterielInformatique,
    ]),
    publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses([
      PublicSpecifiquementAdresse.Seniors,
    ]),
    priseEnChargeSpecifique: PrisesEnChargeSpecifiques([
      PriseEnChargeSpecifique.Surdite,
    ]),
    modalitesAcces: ModalitesAcces([
      ModaliteAcces.SePresenter,
      ModaliteAcces.Telephoner,
      ModaliteAcces.ContacterParMail,
    ]),
    fraisACharge: FraisACharge([Frais.Gratuit]),
    itinerance: Itinerances([Itinerance.Fixe]),
    formationsLabels: FormationsLabels([FormationLabel.FormeAMonEspaceSante]),
    autresFormationsLabels: ['Label Exemple'],
    modalitesAccompagnement: ModalitesAccompagnement([
      ModaliteAccompagnement.AccompagnementIndividuel,
      ModaliteAccompagnement.DansUnAtelier,
    ]),
    ficheAccesLibre: FicheAccesLibre(
      'https://acceslibre.beta.gouv.fr/app/erp/exemple',
    ),
    priseRdv: Url('https://rdv.example.org'),
  },
  visibilite: VisibiliteCartographie('Publie'),
  idsCartographieNationale: IdsCartographieNationale('exemple_1'),
  banId: BanId('51454_0000_00012'),
}

const fiche = (lieu: Lieu, autres: Partial<FicheDuLieu> = {}) =>
  ficheAffichee({
    lieu,
    auteurDerniereModification: NomAffiche('Camille Martin'),
    derniereModificationCoop: MODIFICATION,
    coop: lieu,
    partage: {
      autresMediateurs: NombreDeMediateurs(0),
      activites: NombreDActivites(0),
    },
    ...autres,
  })

const meta: Meta<typeof FicheDuLieuPage> = {
  title: 'Pages/Lieux d’activité/Fiche du lieu',
  component: FicheDuLieuPage,
  args: {
    enregistrer: async () => ({ success: true as const, data: undefined }),
  },
  decorators: [
    (Story) => {
      provide(RECHERCHER_UN_ETABLISSEMENT_KEY, async () => ({
        success: true as const,
        data: { structures: [] },
      }))
      provide(APPLIQUER_LES_DIFFERENCES_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return <div className="fr-container fr-py-4v">{Story()}</div>
    },
  ],
}

export default meta

type Story = StoryObj<typeof FicheDuLieuPage>

export const Complete: Story = {
  name: 'Complète et publiée',
  args: { fiche: fiche(lieuComplet) },
}

export const Vide: Story = {
  name: 'Vide, non publiée, adresse non reconnue',
  args: { fiche: fiche(lieuVide) },
}

export const VidePubliee: Story = {
  name: 'Vide et publiée',
  args: {
    fiche: fiche({
      ...lieuVide,
      visibilite: VisibiliteCartographie('Publie'),
      banId: BanId('51454_0000_00012'),
    }),
  },
}

export const PartageeEtReprise: Story = {
  name: 'Partagée et modifiée par une source externe',
  args: {
    creerUnLieuHref: '/coop/lieux-activite/creer',
    fiche: fiche(
      {
        ...lieuComplet,
        tracabilite: {
          ...lieuComplet.tracabilite,
          derniereModification: ModifieParSource(
            new Date('2026-05-20T09:00:00.000Z'),
            SourceCartographie('dora'),
          ),
        },
      },
      {
        coop: {
          ...lieuComplet,
          fiche: { ...lieuComplet.fiche, horaires: Horaires('Mo 09:00-12:00') },
        },
        partage: {
          autresMediateurs: NombreDeMediateurs(2),
          activites: NombreDActivites(1240),
        },
      },
    ),
  },
}
