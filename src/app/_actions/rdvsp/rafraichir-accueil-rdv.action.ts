'use server'

import { actionBuilder } from '@/configuration/nextjs'
import { signaler } from '@/configuration/telemetry/serveur'
import { withAuth } from '@/features/authentification/middlewares/with-auth'
import { creerOuFusionnerDepuisUsagerExterne } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/domain/creer-ou-fusionner-depuis-usager-externe'
import { communeDeLAdresse } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/ban/commune-de-l-adresse.query'
import { lireLeBeneficiaireLie } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/prisma/beneficiaire-lie.query'
import { creerLeBeneficiaire } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/prisma/creer-le-beneficiaire.mutation'
import { trouverUnDoublon } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/prisma/doublon-de-l-usager.query'
import { mettreAJourLeBeneficiaire } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/prisma/mettre-a-jour-le-beneficiaire.mutation'
import { demandeSignalee } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/rdv-service-public/demande-signalee.adapter'
import type { DemandeDUsagersExternes } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/rdv-service-public/usager-externe.transfer'
import { signalerLesUsagersEcartes } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/telemetrie/usagers-ecartes.adapter'
import { mettreAJourDepuisLUsagerExterne } from '@/features/beneficiaire/abilities/mettre-a-jour-depuis-l-usager-externe/domain/mettre-a-jour-depuis-l-usager-externe'
import { lireLesFichesLiees } from '@/features/beneficiaire/abilities/mettre-a-jour-depuis-l-usager-externe/implementations/prisma/fiches-liees.query'
import { mettreAJourLaFiche } from '@/features/beneficiaire/abilities/mettre-a-jour-depuis-l-usager-externe/implementations/prisma/mettre-a-jour-la-fiche.mutation'
import { usagerModifie } from '@/features/beneficiaire/abilities/mettre-a-jour-depuis-l-usager-externe/implementations/rdv-service-public/usager-modifie.transfer'
import { signalerLEchecDeMiseAJour } from '@/features/beneficiaire/abilities/mettre-a-jour-depuis-l-usager-externe/implementations/telemetrie/echec-de-mise-a-jour.adapter'
import { withMaintenance } from '@/features/maintenance-mode/middlewares/with-maintenance'
import { consulterRdvsAccueil } from '@/features/rdvsp/abilities/consulter-rdvs-accueil/domain/consulter-rdvs-accueil'
import { compteDuMediateur } from '@/features/rdvsp/abilities/consulter-rdvs-accueil/implementations/prisma/compte-du-mediateur.query'
import { lireDonneesAccueilRdv } from '@/features/rdvsp/abilities/consulter-rdvs-accueil/implementations/prisma/donnees-accueil-rdv.query'
import { DECLENCHER_SYNCHRONISATION_ERRORS } from '@/features/rdvsp/abilities/declencher-synchronisation/action/declencher-synchronisation.errors'
import { declencherSynchronisation } from '@/features/rdvsp/abilities/declencher-synchronisation/domain/declencher-synchronisation'
import { compteACible } from '@/features/rdvsp/abilities/declencher-synchronisation/implementations/prisma/compte-a-cible.query'
import { marquerEchecDeSynchronisation } from '@/features/rdvsp/abilities/declencher-synchronisation/implementations/prisma/marquer-echec.mutation'
import { rafraichirAccueilRdv } from '@/features/rdvsp/abilities/rafraichir-accueil-rdv/domain/rafraichir-accueil-rdv'
import { synchroniserCompteRdv } from '@/features/rdvsp/abilities/synchroniser-compte-rdv/domain/synchroniser-compte-rdv'
import { detacherOrganisations } from '@/features/rdvsp/abilities/synchroniser-compte-rdv/implementations/prisma/detacher-organisations.mutation'
import {
  cloturerJournal,
  echouerJournal,
  ouvrirJournal,
} from '@/features/rdvsp/abilities/synchroniser-compte-rdv/implementations/prisma/journal-synchronisation.mutation'
import { aDejaReussiUnePasse } from '@/features/rdvsp/abilities/synchroniser-compte-rdv/implementations/prisma/passes-reussies.query'
import { noterLaSynchronisationReussie } from '@/features/rdvsp/abilities/synchroniser-compte-rdv/implementations/prisma/synchronisation-reussie.mutation'
import { noterLesWebhooksInvalides } from '@/features/rdvsp/abilities/synchroniser-compte-rdv/implementations/prisma/webhooks-invalides.mutation'
import { destinationDesWebhooksJoignable } from '@/features/rdvsp/abilities/synchroniser-compte-rdv/implementations/webhook/destination-des-webhooks.query'
import { synchroniserOrganisations } from '@/features/rdvsp/abilities/synchroniser-organisations/domain/synchroniser-organisations'
import { appliquerPlanOrganisations } from '@/features/rdvsp/abilities/synchroniser-organisations/implementations/prisma/appliquer-plan-organisations.mutation'
import { etatOrganisations } from '@/features/rdvsp/abilities/synchroniser-organisations/implementations/prisma/etat-organisations.query'
import { synchroniserRdvs } from '@/features/rdvsp/abilities/synchroniser-rdvs/domain/synchroniser-rdvs'
import {
  appliquerPlanLot,
  supprimerMotifsOrphelins,
  supprimerRdvs,
} from '@/features/rdvsp/abilities/synchroniser-rdvs/implementations/prisma/appliquer-plan-lot.mutation'
import {
  etatConnuDuLot,
  rdvsDejaImportes,
} from '@/features/rdvsp/abilities/synchroniser-rdvs/implementations/prisma/etat-connu.query'
import { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import type { PropagerLaModificationDUsager } from '@/features/rdvsp/domain/ports'
import { rdvServicePublicApi } from '@/features/rdvsp/implementations/api/rdv-service-public.client'
import { configurationRdvServicePublic } from '@/features/rdvsp/implementations/api/rdv-service-public-configuration.client'
import { enregistrerLesJetons } from '@/features/rdvsp/implementations/prisma/jetons-du-compte.mutation'
import { jetonsCourants } from '@/features/rdvsp/implementations/prisma/jetons-du-compte.query'
import { lireLesUsagersARapprocher } from '@/features/rdvsp/implementations/prisma/usagers-a-rapprocher.query'
import { fromResult } from '@/libraries/nextjs'

const rdvServicePublic = rdvServicePublicApi({
  ...configurationRdvServicePublic(),
  onJetonsRenouveles: enregistrerLesJetons,
  jetonsCourants,
})

const mettreAJourLesFichesLiees = mettreAJourDepuisLUsagerExterne({
  lireLesFichesLiees,
  mettreAJourLaFiche,
  communeDeLAdresse,
})

const propagerLaModificationDUsager: PropagerLaModificationDUsager = (
  modification,
  maintenant,
) =>
  mettreAJourLesFichesLiees({
    usager: usagerModifie(modification, maintenant),
    maintenant,
  }).then(signalerLEchecDeMiseAJour(modification.rdvUserId))

const fusionnerLesUsagers = creerOuFusionnerDepuisUsagerExterne({
  lireLeBeneficiaireLie,
  trouverUnDoublon,
  communeDeLAdresse,
  mettreAJourLeBeneficiaire,
  creerLeBeneficiaire,
})

const creerOuFusionnerLesUsagers = (demande: DemandeDUsagersExternes) =>
  fusionnerLesUsagers(demandeSignalee(demande)).then(signalerLesUsagersEcartes)

const declencher = declencherSynchronisation({
  compteACible,
  synchroniser: synchroniserCompteRdv({
    reconcilierOrganisations: synchroniserOrganisations({
      listerOrganisations: rdvServicePublic.listerOrganisations,
      etatOrganisations,
      appliquerPlan: appliquerPlanOrganisations,
    }),
    reconcilierRdvs: synchroniserRdvs({
      listerRdvs: rdvServicePublic.listerRdvs,
      rdvsDejaImportes,
      etatConnuDuLot,
      appliquerPlan: appliquerPlanLot,
      supprimerRdvs,
      supprimerMotifsOrphelins,
      lireLesUsagersARapprocher,
      rapprocherLesBeneficiaires: creerOuFusionnerLesUsagers,
      propagerLaModificationDUsager,
    }),
    listerWebhooksDeLaCoop: rdvServicePublic.listerWebhooksDeLaCoop,
    poserWebhook: rdvServicePublic.poserWebhook,
    relireWebhooksDeLaCoop: rdvServicePublic.listerWebhooksDeLaCoop,
    reconfigurerWebhook: rdvServicePublic.reconfigurerWebhook,
    destinationDesWebhooksJoignable,
    noterLesWebhooksInvalides,
    detacherOrganisations,
    ouvrirJournal,
    cloturerJournal,
    echouerJournal,
    noterLaSynchronisationReussie,
    aDejaReussiUnePasse,
  }),
  marquerEchec: marquerEchecDeSynchronisation,
  signaler,
})

const rafraichir = rafraichirAccueilRdv({
  declencher,
  consulter: consulterRdvsAccueil({
    compteDuMediateur,
    lireDonnees: lireDonneesAccueilRdv,
  }),
})

export const rafraichirAccueilRdvAction = actionBuilder()
  .use(withAuth())
  .use(withMaintenance())
  .execute(
    fromResult(
      async ({ user }) =>
        rafraichir({
          demandeur: { id: UtilisateurCoopId(user.id), role: user.role },
          maintenant: new Date(),
        }),
      { onError: DECLENCHER_SYNCHRONISATION_ERRORS },
    ),
  )
