import {
  prochaineEtape,
  type Role,
  TypeDeParcours,
  type UtilisateurId,
} from '@/features/inscription/domain'
import { type Result, success } from '@/libraries/result'
import { deciderLeRole } from './decider-le-role'
import type { EchecDeChoisirProfil } from './errors'
import type { ChoisirProfilPorts } from './ports'
import type { ProfilChoisi } from './profil-choisi'

export const choisirProfil =
  ({ lireLEtat, enregistrerProfilChoisi }: ChoisirProfilPorts) =>
  async ({
    userId,
    role,
    maintenant,
  }: {
    readonly userId: UtilisateurId
    readonly role: Role
    readonly maintenant: Date
  }): Promise<Result<ProfilChoisi, EchecDeChoisirProfil>> => {
    const aEnregistrer = deciderLeRole({
      etat: await lireLEtat(userId),
      userId,
      role,
      maintenant,
    })

    if (!aEnregistrer.success) {
      return aEnregistrer
    }

    await enregistrerProfilChoisi(aEnregistrer.data)

    return success({
      role,
      // Stryker disable next-line ObjectLiteral: sans type de parcours, le parcours retenu est déjà celui sans Dataspace
      etapeSuivante: prochaineEtape(aEnregistrer.data.etat, {
        flowType: TypeDeParcours('withoutDataspace'),
        // Stryker disable next-line BooleanLiteral: le parcours sans Dataspace ne regarde pas les lieux d’activité
        hasLieuxActivite: false,
      }),
      aEnregistrer: aEnregistrer.data,
    })
  }
