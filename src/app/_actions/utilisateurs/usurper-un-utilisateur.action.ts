'use server'

import { environnementServeur } from '@/configuration/environnement/serveur'
import { actionBuilder } from '@/configuration/nextjs'
import { estMain } from '@/configuration/projet'
import { signaler } from '@/configuration/telemetry/serveur'
import { adresseDeRetourApresConnexion } from '@/features/authentification/domain/page-d-accueil'
import { RoleDeLaSession } from '@/features/authentification/domain/role-de-la-session'
import { getAuthenticatedSessionToken } from '@/features/authentification/implementations/session/session-token-from-cookies.query'
import { withAdmin } from '@/features/authentification/middlewares/with-admin'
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
import { mettreAJourLesFichesLiees } from '@/features/beneficiaire/abilities/mettre-a-jour-les-fiches-liees/domain/mettre-a-jour-les-fiches-liees'
import { lireLesFichesLiees } from '@/features/beneficiaire/abilities/mettre-a-jour-les-fiches-liees/implementations/prisma/fiches-liees.query'
import { usagerModifie } from '@/features/beneficiaire/abilities/mettre-a-jour-les-fiches-liees/implementations/rdv-service-public/usager-modifie.transfer'
import { signalerLEchecDeMiseAJour } from '@/features/beneficiaire/abilities/mettre-a-jour-les-fiches-liees/implementations/telemetrie/echec-de-mise-a-jour.adapter'
import { mettreAJourLaFicheLiee } from '@/features/beneficiaire/implementations/prisma/fiche-liee.mutation'
import { declencherSynchronisation } from '@/features/rdvsp/abilities/declencher-synchronisation/domain/declencher-synchronisation'
import { compteACible } from '@/features/rdvsp/abilities/declencher-synchronisation/implementations/prisma/compte-a-cible.query'
import { marquerEchecDeSynchronisation } from '@/features/rdvsp/abilities/declencher-synchronisation/implementations/prisma/marquer-echec.mutation'
import { suivreLUsurpation } from '@/features/rdvsp/abilities/suivre-l-usurpation/domain/suivre-l-usurpation'
import { compteReliePar } from '@/features/rdvsp/abilities/suivre-l-usurpation/implementations/prisma/compte-relie-par.query'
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
import {
  compteTenuPar,
  tientUnCompte,
} from '@/features/rdvsp/implementations/prisma/compte-tenu-par.query'
import { enregistrerLesJetons } from '@/features/rdvsp/implementations/prisma/jetons-du-compte.mutation'
import { jetonsCourants } from '@/features/rdvsp/implementations/prisma/jetons-du-compte.query'
import { rattacher } from '@/features/rdvsp/implementations/prisma/rattachement.mutation'
import { lireLesUsagersARapprocher } from '@/features/rdvsp/implementations/prisma/usagers-a-rapprocher.query'
import { USURPER_UN_UTILISATEUR_ERRORS } from '@/features/utilisateurs/abilities/usurper-un-utilisateur/action/usurper-un-utilisateur.errors'
import { UsurperUnUtilisateurValidation } from '@/features/utilisateurs/abilities/usurper-un-utilisateur/action/usurper-un-utilisateur.validation'
import { PorteeUsurpation } from '@/features/utilisateurs/abilities/usurper-un-utilisateur/domain/index'
import { usurperUnUtilisateur as usurper } from '@/features/utilisateurs/abilities/usurper-un-utilisateur/domain/usurper-un-utilisateur'
import { cibleUsurpation } from '@/features/utilisateurs/abilities/usurper-un-utilisateur/implementations/prisma/cible-usurpation.query'
import { ouvrirLUsurpation } from '@/features/utilisateurs/abilities/usurper-un-utilisateur/implementations/prisma/ouvrir-l-usurpation.mutation'
import { identifiantsDe, UtilisateurId } from '@/features/utilisateurs/domain'
import { fromResult, withInput } from '@/libraries/nextjs'
import { success } from '@/libraries/result'

const rdvServicePublic = rdvServicePublicApi({
  ...configurationRdvServicePublic(),
  onJetonsRenouveles: enregistrerLesJetons,
  jetonsCourants,
})

const mettreAJourLesFichesDeLUsager = mettreAJourLesFichesLiees({
  lireLesFichesLiees,
  mettreAJourLaFiche: mettreAJourLaFicheLiee,
  communeDeLAdresse,
})

const propagerLaModificationDUsager: PropagerLaModificationDUsager = ({
  modification,
  maintenant,
}) =>
  mettreAJourLesFichesDeLUsager({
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

const suivreLUsurpationDansRdv = suivreLUsurpation({
  compteReliePar,
  compteTenuPar,
  tientUnCompte,
  rattacher,
  demanderLaSynchronisation: async ({
    usurpateurId,
    utilisateurId,
    maintenant,
  }) => {
    declencher({
      demandeur: { id: usurpateurId, role: 'Admin' },
      utilisateurId,
      seulementSansWebhook: false,
      maintenant,
    }).catch(signaler)
  },
})

const usurperUnUtilisateur = usurper({
  lireLaCible: cibleUsurpation,
  ouvrirLUsurpation,
})

export const usurperUnUtilisateurAction = actionBuilder()
  .use(withAuth())
  .use(withAdmin())
  .use(withInput(UsurperUnUtilisateurValidation))
  .execute(
    fromResult(
      async ({ input, user }) => {
        const resultat = await usurperUnUtilisateur({
          utilisateurId: UtilisateurId.safe(input.utilisateurId),
          usurpateurId: UtilisateurId(user.id),
          jetonDeSession: await getAuthenticatedSessionToken(),
          portee: PorteeUsurpation(
            environnementServeur().SUDO_USURPATION
              ? 'TousLesComptes'
              : 'FixturesSeulement',
          ),
        })

        if (!resultat.success) return resultat

        const { cible } = resultat.data

        await suivreLUsurpationDansRdv({
          usurpateurId: UtilisateurCoopId(user.id),
          cible: {
            id: UtilisateurCoopId(cible.id),
            compteDeTest: cible.origine === 'Fixture',
          },
          enProduction: estMain(),
          maintenant: new Date(),
        })
          .then(
            (suivi) =>
              suivi.success ||
              signaler(
                new Error(
                  `Compte RDV de démonstration non rattaché : ${suivi.error._tag}`,
                ),
              ),
          )
          .catch(signaler)

        const { mediateurId, coordinateurId } = identifiantsDe(
          cible.rattachements,
        )
        return success({
          nom: cible.nom,
          redirection: adresseDeRetourApresConnexion({
            role: RoleDeLaSession(cible.role),
            inscriptionValidee:
              cible.inscription._tag === 'Le' ? cible.inscription.date : null,
            mediateur: mediateurId === null ? null : { id: mediateurId },
            coordinateur:
              coordinateurId === null ? null : { id: coordinateurId },
          }),
        })
      },
      { onError: USURPER_UN_UTILISATEUR_ERRORS },
    ),
  )
