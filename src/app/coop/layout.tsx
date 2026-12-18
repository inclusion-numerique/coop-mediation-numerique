import { redirect } from 'next/navigation'
import type { PropsWithChildren } from 'react'
import { confirmerLEmployeuseApresRuptureAction } from '@/app/_actions/employeuse/confirmer-l-employeuse-apres-rupture.action'
import { choisirLaVisibiliteApresRuptureAction } from '@/app/_actions/mediateurs/choisir-la-visibilite-apres-rupture.action'
import { authenticateUser } from '@/configuration/authentification/serveur'
import { MesureDuProfil, profilMesure } from '@/configuration/telemetry'
import { LierLaDeconnexion } from '@/features/authentification/abilities/se-deconnecter/ui/slots/LierLaDeconnexion.slot'
import {
  aTermineSonInscription,
  pageDAccueil,
} from '@/features/authentification/domain/page-d-accueil'
import { gestionDesOrganisations } from '@/features/authentification/implementations/proconnect/gestion-des-organisations.transfer'
import { proConnectHostname } from '@/features/authentification/implementations/proconnect/proconnect.client'
import { CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/action/confirmer-l-employeuse-apres-rupture.key'
import { ConfirmationDeLEmployeuseApresRupture } from '@/features/employeuse/abilities/confirmer-l-employeuse-apres-rupture/ui/slots/ConfirmationDeLEmployeuseApresRupture.slot'
import { consulterLEmployeuseAConfirmer } from '@/features/employeuse/abilities/consulter-l-employeuse-a-confirmer/domain/consulter-l-employeuse-a-confirmer'
import { UtilisateurId as UtilisateurIdDeLEmployeuse } from '@/features/employeuse/domain'
import { lireLaSituationApresRupture } from '@/features/employeuse/implementations/prisma/situation-apres-rupture.query'
import InscriptionStepsLayout from '@/features/inscription/ui/layouts/InscriptionStepsLayout'
import { BanniereDeMaintenance } from '@/features/maintenance-mode/abilities/consulter-la-maintenance/ui/slots/BanniereDeMaintenance.slot'
import { messageAffiche } from '@/features/maintenance-mode/domain'
import { consulterLaMaintenance } from '@/features/maintenance-mode/implementations/prisma/etat-de-maintenance.query'
import { CHOISIR_LA_VISIBILITE_APRES_RUPTURE_ACTION_KEY } from '@/features/mediateurs/abilities/choisir-la-visibilite-apres-rupture/action/choisir-la-visibilite-apres-rupture.key'
import { ChoixDeVisibiliteApresRupture } from '@/features/mediateurs/abilities/choisir-la-visibilite-apres-rupture/ui/slots/ChoixDeVisibiliteApresRupture.slot'
import { consulterLaRuptureEnAttente } from '@/features/mediateurs/abilities/consulter-la-rupture-en-attente/domain/consulter-la-rupture-en-attente'
import { MediateurId } from '@/features/mediateurs/domain'
import { lireMediateurEtContrats } from '@/features/mediateurs/implementations/prisma/mediateur-et-contrats.query'
import { accesALaCoop } from '@/features/navigation/domain'
import { CoopShellLayout } from '@/features/navigation/ui/layouts/CoopShellLayout'
import { AccesReserveAuxUtilisateurs } from '@/features/navigation/ui/slots/AccesReserveAuxUtilisateurs.slot'
import Header from '@/features/navigation/ui/slots/Header.slot'
import PublicFooter from '@/features/navigation/ui/slots/PublicFooter.slot'
import TerminerUsurpationHeaderUserMenuItem from '@/features/utilisateurs/abilities/terminer-l-usurpation/ui/slots/TerminerUsurpationHeaderUserMenuItem.slot'
import { ActionBinder } from '@/libraries/nextjs/injection'

const Layout = async ({ children }: PropsWithChildren) => {
  const user = await authenticateUser()
  const acces = accesALaCoop({
    role: user.role,
    inscriptionAchevee: aTermineSonInscription(user),
  })

  if (acces._tag === 'ReserveAuxUtilisateurs') {
    return (
      <CoopShellLayout
        cadre="etape"
        entete={
          <Header
            user={user}
            accueil={pageDAccueil(user)}
            terminerUsurpation={<TerminerUsurpationHeaderUserMenuItem />}
            fullWidth
            variant="coop"
          />
        }
        pied={<PublicFooter />}
      >
        <InscriptionStepsLayout>
          <AccesReserveAuxUtilisateurs role={acces.role} />
        </InscriptionStepsLayout>
      </CoopShellLayout>
    )
  }

  if (acces._tag === 'InscriptionInachevee') {
    redirect('/inscription')
  }

  const ruptureEnAttente =
    user.mediateur == null
      ? null
      : await consulterLaRuptureEnAttente({ lireMediateurEtContrats })({
          mediateurId: MediateurId(user.mediateur.id),
          maintenant: new Date(),
        })

  if (ruptureEnAttente?.success) {
    return (
      <CoopShellLayout
        cadre="etape"
        entete={
          <Header
            user={user}
            accueil={pageDAccueil(user)}
            terminerUsurpation={<TerminerUsurpationHeaderUserMenuItem />}
            fullWidth
            variant="coop"
          />
        }
        pied={<PublicFooter />}
      >
        <InscriptionStepsLayout>
          <ActionBinder
            bind={CHOISIR_LA_VISIBILITE_APRES_RUPTURE_ACTION_KEY}
            to={choisirLaVisibiliteApresRuptureAction}
          >
            <ChoixDeVisibiliteApresRupture />
          </ActionBinder>
        </InscriptionStepsLayout>
      </CoopShellLayout>
    )
  }

  const employeuseAConfirmer =
    user.mediateur == null
      ? null
      : await consulterLEmployeuseAConfirmer({ lireLaSituationApresRupture })({
          utilisateurId: UtilisateurIdDeLEmployeuse(user.id),
          maintenant: new Date(),
        })

  if (employeuseAConfirmer?.success) {
    return (
      <CoopShellLayout
        cadre="etape"
        entete={
          <Header
            user={user}
            accueil={pageDAccueil(user)}
            terminerUsurpation={<TerminerUsurpationHeaderUserMenuItem />}
            fullWidth
            variant="coop"
          />
        }
        pied={<PublicFooter />}
      >
        <InscriptionStepsLayout>
          <ActionBinder
            bind={CONFIRMER_L_EMPLOYEUSE_APRES_RUPTURE_ACTION_KEY}
            to={confirmerLEmployeuseApresRuptureAction}
          >
            <LierLaDeconnexion>
              <ConfirmationDeLEmployeuseApresRupture
                aConfirmer={employeuseAConfirmer.data.employeuse}
                gestionDesOrganisations={gestionDesOrganisations(
                  proConnectHostname,
                )}
              />
            </LierLaDeconnexion>
          </ActionBinder>
        </InscriptionStepsLayout>
      </CoopShellLayout>
    )
  }

  const maintenance = await consulterLaMaintenance()

  return (
    <CoopShellLayout
      cadre="application"
      banniere={
        maintenance._tag === 'Active' ? (
          <BanniereDeMaintenance message={messageAffiche(maintenance)} />
        ) : null
      }
    >
      <MesureDuProfil profil={profilMesure(user)}>{children}</MesureDuProfil>
    </CoopShellLayout>
  )
}

export default Layout
