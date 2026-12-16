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
import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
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
import { serviceDAdresseQuiTrouve } from '@/libraries/ban/temoin'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { inject, keyFor, provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { NomAffiche } from '@/libraries/nom-affiche'
import { Toaster } from '@/libraries/ui/toast'
import { APPLIQUER_LES_DIFFERENCES_ACTION_KEY } from '../../action/appliquer-les-differences.key'
import {
  type EtablissementTrouve,
  RECHERCHER_UN_ETABLISSEMENT_KEY,
} from '../../action/rechercher-un-etablissement.key'
import {
  type FicheDuLieu,
  NombreDActivites,
  NombreDeMediateurs,
} from '../../domain'
import type { EnregistrerUneSection } from '../hooks/use-enregistrement-de-section'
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

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ENREGISTRER = keyFor<EnregistrerUneSection>('fiche-du-lieu.enregistrer')

const enregistrerTemoin: EnregistrerUneSection = (saisie) =>
  inject(ENREGISTRER)(saisie)

const quiRepond =
  (reponse: Awaited<ReturnType<EnregistrerUneSection>>): Decorator =>
  (Story) => (
    <ActionTemoin bind={ENREGISTRER} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const enregistrementReussi = quiRepond(ServerActionSuccess(undefined))

const complete = { ...Complete.args, enregistrer: enregistrerTemoin }

const vide = { ...Vide.args, enregistrer: enregistrerTemoin }

const videPubliee = { ...VidePubliee.args, enregistrer: enregistrerTemoin }

const partagee = { ...PartageeEtReprise.args, enregistrer: enregistrerTemoin }

const dans = ({ canvas, canvasElement }: Scenario, section: string) =>
  within(
    canvas
      .getByRole('heading', { name: section })
      .closest<HTMLElement>('[id]') ?? canvasElement,
  )

const modifier = async (scenario: Scenario, section: string) => {
  await scenario.canvas.findByRole(
    'heading',
    { name: section },
    { timeout: 5000 },
  )
  await scenario.userEvent.click(
    dans(scenario, section).getByRole('button', { name: /Modifier|Compléter/ }),
  )
}

const remplacer = async (
  { userEvent }: Scenario,
  champ: HTMLElement,
  texte: string,
) => {
  await userEvent.clear(champ)
  await userEvent.type(champ, texte)
}

const cocher = async (scenario: Scenario, section: string, nom: RegExp) =>
  scenario.userEvent.click(
    await dans(scenario, section).findByRole('checkbox', { name: nom }),
  )

const cliquerSur = async ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(await canvas.findByRole('button', { name: bouton }))

const basculer = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    await canvas.findByRole(
      'checkbox',
      { name: /Rendre ce lieu visible/ },
      { timeout: 5000 },
    ),
  )

const envois = ({ canvas }: Scenario, nombre: number) =>
  waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(nombre))

const modificationEnvoyee = async (scenario: Scenario): Promise<unknown> => {
  await envois(scenario, 1)
  const [envoi] = donneesEnvoyees(scenario.canvas) as {
    modification: unknown
  }[]
  return envoi?.modification
}

export const DescriptionModifiee: Story = {
  name: 'Modifier la description l’enregistre et referme la section',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas } = scenario
    await modifier(scenario, 'Description du lieu')
    await remplacer(
      scenario,
      await canvas.findByRole('textbox', { name: /Résumé/ }),
      'Un nouveau résumé',
    )
    await cliquerSur(scenario, 'Enregistrer')

    await canvas.findByText('Le lieu d’activité a bien été modifié.')
    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      section: 'Description',
      presentationResume: 'Un nouveau résumé',
      formationsLabels: ['Formé à « Mon Espace Santé »'],
    })
    await expect(
      canvas.queryByRole('button', { name: 'Enregistrer' }),
    ).not.toBeInTheDocument()
  },
}

export const EnregistrementRefuse: Story = {
  name: 'Un enregistrement refusé s’explique et laisse la section ouverte',
  tags: ['interaction'],
  args: complete,
  decorators: [quiRepond(ServerActionError('FicheIntrouvable'))],
  play: async (scenario) => {
    await modifier(scenario, 'Description du lieu')
    await cliquerSur(scenario, 'Enregistrer')

    await scenario.canvas.findByText(
      'Ce lieu d’activité n’existe pas ou a été supprimé',
    )
    await expect(
      scenario.canvas.getByRole('textbox', { name: /Résumé/ }),
    ).toBeVisible()
  },
}

export const ModificationAnnulee: Story = {
  name: 'Annuler une modification rétablit la saisie d’origine',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas } = scenario
    await modifier(scenario, 'Description du lieu')
    await remplacer(
      scenario,
      await canvas.findByRole('textbox', { name: /Résumé/ }),
      'Un brouillon',
    )
    await cliquerSur(scenario, 'Annuler')
    await modifier(scenario, 'Description du lieu')

    await expect(
      await canvas.findByRole('textbox', { name: /Résumé/ }),
    ).toHaveValue('Un lieu pour apprendre le numérique.')
  },
}

export const NouvelHoraire: Story = {
  name: 'Un créneau ouvert sans heures est refusé, puis enregistré une fois rempli',
  tags: ['interaction'],
  args: videPubliee,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await modifier(scenario, 'Informations pratiques')
    await userEvent.click(
      await canvas.findByRole('checkbox', { name: 'Ouvert le mardi matin' }),
    )
    await cliquerSur(scenario, 'Enregistrer')
    await expect(await canvas.findAllByText('À renseigner')).toHaveLength(2)
    await expect(donneesEnvoyees(canvas)).toEqual([])
    await userEvent.type(
      canvas.getByLabelText('Ouverture du mardi matin'),
      '08:30',
    )
    await userEvent.type(
      canvas.getByLabelText('Fermeture du mardi matin'),
      '12:00',
    )
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      section: 'InformationsPratiques',
      openingHours: {
        Tu: {
          am: { isOpen: true, startTime: '08:30', endTime: '12:00' },
          pm: { isOpen: false },
        },
      },
    })
  },
}

export const CreneauFerme: Story = {
  name: 'Fermer un créneau efface ses heures',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await modifier(scenario, 'Informations pratiques')
    await userEvent.click(
      await canvas.findByRole('checkbox', { name: 'Ouvert le lundi matin' }),
    )
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      openingHours: {
        Mo: {
          am: { isOpen: false, startTime: null, endTime: null },
          pm: { isOpen: true, startTime: '14:00', endTime: '18:30' },
        },
      },
    })
  },
}

export const CommentaireSansCreneau: Story = {
  name: 'Une précision sur les horaires demande au moins un créneau',
  tags: ['interaction'],
  args: videPubliee,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await modifier(scenario, 'Informations pratiques')
    await userEvent.type(
      await canvas.findByRole('textbox', {
        name: /Précision sur les horaires/,
      }),
      'Fermé les jours fériés',
    )
    await cliquerSur(scenario, 'Enregistrer')

    await canvas.findByText(
      'Renseignez au moins un créneau pour ajouter un commentaire aux horaires',
    )
    await expect(donneesEnvoyees(canvas)).toEqual([])
  },
}

export const ServicesModifies: Story = {
  name: 'Cocher et décocher des services change la liste enregistrée',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const section = 'Services & accompagnements proposés'
    await modifier(scenario, section)
    await cocher(scenario, section, /Aide aux démarches administratives/)
    await cocher(scenario, section, /En autonomie/)
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toEqual({
      section: 'ServicesEtAccompagnement',
      services: ['Accès internet et matériel informatique'],
      modalitesAccompagnement: [
        'Accompagnement individuel',
        'Dans un atelier collectif',
        'En autonomie',
      ],
    })
  },
}

export const TelephoneObligatoire: Story = {
  name: 'Proposer de téléphoner demande un numéro',
  tags: ['interaction'],
  args: videPubliee,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    const section = 'Modalités d’accès au service'
    await modifier(scenario, section)
    await cocher(scenario, section, /Téléphoner/)
    await cliquerSur(scenario, 'Enregistrer')
    await canvas.findByText('Le numéro de téléphone est obligatoire.')
    await userEvent.type(
      canvas.getByRole('textbox', { name: /Numéro de téléphone/ }),
      '0199000000',
    )
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      section: 'ModalitesAccesAuService',
      parTelephone: true,
      numeroTelephone: '0199000000',
    })
  },
}

export const ToutPublic: Story = {
  name: 'Accueillir tout public masque les publics spécifiques',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const section = 'Types de publics accueillis'
    await modifier(scenario, section)
    await cocher(scenario, section, /tout public/)
    await expect(
      dans(scenario, section).queryByRole('checkbox', { name: /Seniors/ }),
    ).not.toBeInTheDocument()
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      section: 'TypesDePublicsAccueillis',
      toutPublic: true,
      priseEnChargeSpecifique: ['Surdité'],
    })
  },
}

export const Publication: Story = {
  name: 'Rendre le lieu visible ouvre ses informations publiques',
  tags: ['interaction'],
  args: vide,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas } = scenario
    await basculer(scenario)

    await expect(await modificationEnvoyee(scenario)).toEqual({
      section: 'VisibiliteCartographie',
      visiblePourCartographieNationale: true,
    })
    await expect(
      await canvas.findByRole('heading', { name: 'Description du lieu' }),
    ).toBeVisible()
  },
}

export const PublicationRefusee: Story = {
  name: 'Une publication refusée s’explique et remet la bascule en place',
  tags: ['interaction'],
  args: vide,
  decorators: [quiRepond(ServerActionError('PublicationSansAdresse'))],
  play: async (scenario) => {
    const { canvas } = scenario
    await basculer(scenario)

    await canvas.findByText(
      'Choisissez l’adresse du lieu d’activité dans la liste proposée pour pouvoir le rendre visible sur la cartographie.',
    )
    await expect(
      canvas.getByRole('checkbox', { name: /Rendre ce lieu visible/ }),
    ).not.toBeChecked()
    await expect(
      canvas.queryByRole('heading', { name: 'Description du lieu' }),
    ).not.toBeInTheDocument()
  },
}

const etablissement: EtablissementTrouve = {
  nom: 'Tiers-lieu des Ardennes',
  siret: '00000000000026',
  adresse: '21 rue des Ardennes',
  codePostal: '75019',
  commune: 'Paris',
  codeInsee: '75119',
}

const rechercheDEtablissement: Decorator = (Story) => {
  provide(RECHERCHER_UN_ETABLISSEMENT_KEY, async () =>
    ServerActionSuccess({ structures: [etablissement] }),
  )
  return Story()
}

const INFORMATIONS_GENERALES = 'Informations générales'

const rechercherLEtablissement = async (scenario: Scenario) => {
  await modifier(scenario, INFORMATIONS_GENERALES)
  await cliquerSur(scenario, 'Vider la recherche')
  await scenario.userEvent.type(
    await scenario.canvas.findByRole('combobox', { name: /Nom ou SIRET/ }),
    'Ardennes',
  )
  await scenario.userEvent.click(
    await screen.findByRole('option', { name: /Tiers-lieu des Ardennes/ }),
  )
}

export const ChangementDeSiret: Story = {
  name: 'Choisir un établissement reprend son nom, son SIRET et son adresse',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi, rechercheDEtablissement],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    await rechercherLEtablissement(scenario)
    await scenario.canvas.findByText(/21 rue des Ardennes, 75019/)
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      section: 'InformationsGenerales',
      nom: 'Tiers-lieu des Ardennes',
      siret: '00000000000026',
      adresseBan: { nom: '21 Rue des Ardennes', codeInsee: '75119' },
    })
  },
}

export const EtablissementNonLocalise: Story = {
  name: 'Un établissement à l’adresse inconnue est écarté avec une explication',
  tags: ['interaction'],
  args: complete,
  decorators: [
    enregistrementReussi,
    (Story) => {
      provide(RECHERCHER_UN_ETABLISSEMENT_KEY, async () =>
        ServerActionSuccess({
          structures: [{ ...etablissement, codeInsee: '' }],
        }),
      )
      return Story()
    },
  ],
  play: async (scenario) => {
    await rechercherLEtablissement(scenario)

    await scenario.canvas.findByText(
      /est introuvable dans la Base Adresse Nationale/,
    )
    await cliquerSur(scenario, 'Enregistrer')
    await scenario.canvas.findByText(
      'Veuillez rechercher et sélectionner une structure',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const SansSiret: Story = {
  name: 'Sans SIRET, le nom et l’adresse se saisissent à la main',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  beforeEach: serviceDAdresseQuiTrouve,
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await modifier(scenario, INFORMATIONS_GENERALES)
    await cocher(scenario, INFORMATIONS_GENERALES, /pas de SIRET/)
    await remplacer(
      scenario,
      await canvas.findByRole('textbox', { name: /Nom du lieu/ }),
      'Bus numérique',
    )
    await cliquerSur(scenario, "Vider l'adresse")
    await userEvent.type(
      canvas.getByRole('combobox', { name: /Adresse/ }),
      '21 rue des ardennes',
    )
    await userEvent.click(
      await screen.findByRole('option', { name: /21 Rue des Ardennes/ }),
    )
    await cocher(scenario, INFORMATIONS_GENERALES, /itinérant/)
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      nom: 'Bus numérique',
      siret: null,
      lieuItinerant: true,
      adresseBan: { nom: '21 Rue des Ardennes' },
    })
  },
}

export const SansSiretAnnule: Story = {
  name: 'Annuler rétablit le SIRET qu’on avait déclaré absent',
  tags: ['interaction'],
  args: complete,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await modifier(scenario, INFORMATIONS_GENERALES)
    await cocher(scenario, INFORMATIONS_GENERALES, /pas de SIRET/)
    await cliquerSur(scenario, 'Annuler')
    await modifier(scenario, INFORMATIONS_GENERALES)

    await expect(
      await scenario.canvas.findByRole('checkbox', { name: /pas de SIRET/ }),
    ).not.toBeChecked()
  },
}

export const PartageAConfirmer: Story = {
  name: 'Modifier un lieu partagé demande une confirmation',
  tags: ['interaction'],
  args: partagee,
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    const { canvas } = scenario
    await modifier(scenario, INFORMATIONS_GENERALES)
    await cliquerSur(scenario, 'Enregistrer')
    await canvas.findByText(
      'Confirmez que cette modification vaut pour toutes les personnes qui travaillent sur ce lieu, ou créez un nouveau lieu.',
    )
    await expect(donneesEnvoyees(canvas)).toEqual([])
    await cocher(scenario, INFORMATIONS_GENERALES, /Je confirme/)
    await cliquerSur(scenario, 'Enregistrer')

    await expect(await modificationEnvoyee(scenario)).toMatchObject({
      section: 'InformationsGenerales',
      nom: 'Médiathèque Exemple',
    })
  },
}

const choixQuiRepond =
  (reponse: ServerActionResult<unknown, 'FicheIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin bind={APPLIQUER_LES_DIFFERENCES_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const ouvrirLesDifferences = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(
    () =>
      expect(
        document.querySelector('#differences-avec-la-cartographie'),
      ).toHaveAttribute('data-fr-js-modal'),
    { timeout: 5000 },
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Voir les différences' }),
  )
  await canvas.findByRole('dialog', {
    name: 'Différences avec la cartographie nationale',
  })
}

export const DifferencesAcceptees: Story = {
  name: 'Sans choix contraire, la version de la cartographie est retenue',
  tags: ['interaction'],
  args: partagee,
  decorators: [choixQuiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLesDifferences(scenario)
    await cliquerSur(scenario, 'Enregistrer')

    await scenario.canvas.findByText('La fiche a été mise à jour')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        id: '00000000-0000-0000-0000-000000000001',
        choix: { horaires: 'registre' },
      },
    ])
  },
}

export const DifferencesRefusees: Story = {
  name: 'On peut garder sa propre saisie plutôt que celle de la cartographie',
  tags: ['interaction'],
  args: partagee,
  decorators: [choixQuiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLesDifferences(scenario)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('radio', { name: 'Votre saisie' }),
    )
    await cliquerSur(scenario, 'Enregistrer')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        {
          id: '00000000-0000-0000-0000-000000000001',
          choix: { horaires: 'coop' },
        },
      ]),
    )
  },
}

export const DifferencesEnEchec: Story = {
  name: 'Un choix refusé s’explique',
  tags: ['interaction'],
  args: partagee,
  decorators: [choixQuiRepond(ServerActionError('FicheIntrouvable'))],
  play: async (scenario) => {
    await ouvrirLesDifferences(scenario)
    await cliquerSur(scenario, 'Enregistrer')

    await scenario.canvas.findByText(
      'Ce lieu d’activité n’existe pas ou a été supprimé',
    )
  },
}

export const DifferencesAnnulees: Story = {
  name: 'Annuler laisse la fiche telle quelle',
  tags: ['interaction'],
  args: partagee,
  decorators: [choixQuiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLesDifferences(scenario)
    await cliquerSur(scenario, 'Annuler')

    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}
