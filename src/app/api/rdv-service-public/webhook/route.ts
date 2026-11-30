import { type NextRequest, NextResponse } from 'next/server'
import { environnementServeur } from '@/configuration/environnement/serveur'
import { signaler } from '@/configuration/telemetry/serveur'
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
import { messageDuWebhookRdv } from '@/features/rdvsp/abilities/recevoir-webhook-rdv/domain/message-du-webhook-rdv'
import { recevoirWebhookRdv } from '@/features/rdvsp/abilities/recevoir-webhook-rdv/domain/recevoir-webhook-rdv'
import { lireNotificationRdv } from '@/features/rdvsp/abilities/recevoir-webhook-rdv/implementations/api/notification-rdv.params'
import {
  enregistrerRdvDeLaNotification,
  supprimerRdvDeLaNotification,
} from '@/features/rdvsp/abilities/recevoir-webhook-rdv/implementations/prisma/webhook-rdv.mutation'
import {
  comptePourWebhook,
  organisationConnue,
  rdvConnuParId,
} from '@/features/rdvsp/abilities/recevoir-webhook-rdv/implementations/prisma/webhook-rdv.query'
import { messageDuWebhookUsager } from '@/features/rdvsp/abilities/recevoir-webhook-usager/domain/message-du-webhook-usager'
import { recevoirWebhookUsager } from '@/features/rdvsp/abilities/recevoir-webhook-usager/domain/recevoir-webhook-usager'
import { lireNotificationUsager } from '@/features/rdvsp/abilities/recevoir-webhook-usager/implementations/api/notification-usager.params'
import { beneficiairesLiesAUsager } from '@/features/rdvsp/abilities/recevoir-webhook-usager/implementations/prisma/beneficiaires-lies.query'
import { usagerConnu } from '@/features/rdvsp/abilities/recevoir-webhook-usager/implementations/prisma/usager-connu.query'
import {
  anonymiserEtSupprimerUsager,
  mettreAJourUsager,
} from '@/features/rdvsp/abilities/recevoir-webhook-usager/implementations/prisma/webhook-usager.mutation'
import { aiguillerNotificationWebhook } from '@/features/rdvsp/domain/webhook/aiguiller-notification-webhook'
import { tracerUneSuppression } from '@/features/rdvsp/implementations/prisma/traces-de-suppression.mutation'
import { lireLesUsagersARapprocher } from '@/features/rdvsp/implementations/prisma/usagers-a-rapprocher.query'
import { journaliserWebhook } from '@/features/rdvsp/implementations/webhook/journal-du-webhook.mutation'
import { lireNotificationWebhook } from '@/features/rdvsp/implementations/webhook/notification-webhook.params'
import {
  ENTETE_SIGNATURE_WEBHOOK,
  signatureValide,
} from '@/features/rdvsp/implementations/webhook/signature-du-webhook.middleware'

const fusionnerLesUsagers = creerOuFusionnerDepuisUsagerExterne({
  lireLeBeneficiaireLie,
  trouverUnDoublon,
  communeDeLAdresse,
  mettreAJourLeBeneficiaire,
  creerLeBeneficiaire,
})

const creerOuFusionnerLesUsagers = (demande: DemandeDUsagersExternes) =>
  fusionnerLesUsagers(demandeSignalee(demande)).then(signalerLesUsagersEcartes)

const mettreAJourLesFichesLiees = mettreAJourDepuisLUsagerExterne({
  lireLesFichesLiees,
  mettreAJourLaFiche,
  communeDeLAdresse,
})

const recevoirLeRdv = recevoirWebhookRdv({
  lireNotification: lireNotificationRdv,
  comptePourWebhook,
  rdvConnuParId,
  organisationConnue,
  enregistrer: enregistrerRdvDeLaNotification,
  supprimer: supprimerRdvDeLaNotification,
  tracerLaSuppression: tracerUneSuppression,
  lireLesUsagersARapprocher,
  rapprocherLesBeneficiaires: creerOuFusionnerLesUsagers,
})

const recevoirLUsager = recevoirWebhookUsager({
  lireNotification: lireNotificationUsager,
  beneficiairesLies: beneficiairesLiesAUsager,
  usagerConnu,
  mettreAJour: mettreAJourUsager,
  anonymiserEtSupprimer: anonymiserEtSupprimerUsager,
  tracerLaSuppression: tracerUneSuppression,
  propagerLaModification: async (modification, maintenant) =>
    mettreAJourLesFichesLiees({
      usager: usagerModifie(modification, maintenant),
      maintenant,
    }).then(signalerLEchecDeMiseAJour(modification.rdvUserId)),
})

const traiter = aiguillerNotificationWebhook({
  traiterRdv: async ({ evenement, donnees, etatDu }) =>
    journaliserWebhook(
      messageDuWebhookRdv(
        await recevoirLeRdv({
          evenement,
          payload: donnees,
          maintenant: new Date(),
          etatDu,
        }),
      ),
    ),
  traiterUsager: async ({ evenement, donnees, etatDu, modifieLe }) =>
    journaliserWebhook(
      messageDuWebhookUsager(
        await recevoirLUsager({
          evenement,
          payload: donnees,
          maintenant: new Date(),
          etatDu,
          modifieLe,
        }),
      ),
    ),
  journaliser: journaliserWebhook,
})

export const POST = async (request: NextRequest) => {
  try {
    const corpsBrut = await request.text()

    if (
      !signatureValide({
        corpsBrut,
        signature: request.headers.get(ENTETE_SIGNATURE_WEBHOOK),
        secret: environnementServeur().RDV_SERVICE_PUBLIC_WEBHOOK_SECRET,
      })
    ) {
      journaliserWebhook('signature refusée')

      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const notification = lireNotificationWebhook(JSON.parse(corpsBrut))

    if (notification === null) {
      journaliserWebhook('enveloppe de notification illisible')

      return NextResponse.json(
        { error: 'Invalid webhook payload structure' },
        { status: 400 },
      )
    }

    await traiter(notification)

    return NextResponse.json({ status: 'ok' })
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: journal de webhook, conservé le temps de la mise en production
    console.error('[rdvsp webhook] Error processing webhook:', error)
    signaler(error)

    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 },
    )
  }
}
