import type { Siret } from '@/libraries/insee'
import { failure, type Result, success } from '@/libraries/result'
import { UtilisateurIntrouvable } from '../../../domain/errors'
import type { IdentiteEmployeuse } from '../../../domain/identite-employeuse'
import { ruptureSansContratActif } from '../../../domain/rupture/rupture-sans-contrat'
import type { UtilisateurId } from '../../../domain/utilisateur-id'
import { employeuseExistante } from './employeuse-du-siret'
import {
  type EchecDeRattacherAUneEmployeuse,
  IdentiteInexploitable,
  type SireneIndisponible,
} from './errors'
import type { EtablissementSirene } from './etablissement-sirene'
import { MotifSansRattachement } from './motif-sans-rattachement'
import type { LireLEtablissement, RattacherAUneEmployeusePorts } from './ports'
import type { Rattachement } from './rattachement'
import type { SourceDuRattachement } from './source-du-rattachement'
import type { StatutDeConseillerNumerique } from './statut-de-conseiller-numerique'

type IdentiteRetenue = Result<
  IdentiteEmployeuse,
  SireneIndisponible | IdentiteInexploitable
>

const identiteRetenue = (
  identite: IdentiteEmployeuse | null,
): IdentiteRetenue =>
  identite === null ? failure(IdentiteInexploitable()) : success(identite)

const identiteDeLEtablissement = (
  etablissement: EtablissementSirene,
): IdentiteRetenue =>
  etablissement._tag === 'Ferme'
    ? failure(IdentiteInexploitable())
    : identiteRetenue(etablissement.identite)

const identiteDuSiret = async (
  lireLEtablissement: LireLEtablissement,
  siret: Siret,
): Promise<IdentiteRetenue> => {
  const etablissement = await lireLEtablissement(siret)

  return etablissement.success
    ? identiteDeLEtablissement(etablissement.data)
    : etablissement
}

const dispositifFixeLEmployeuse = (
  statut: StatutDeConseillerNumerique,
  maintenant: Date,
): boolean =>
  statut._tag === 'EnPoste' &&
  ruptureSansContratActif({ contrats: statut.contrats, maintenant }) === null

export const rattacherAUneEmployeuse =
  ({
    lireLEtablissement,
    lireLeStatutDeConseillerNumerique,
    lireLesEmployeusesDuSiret,
    creerLEmployeuse,
    enregistrerLeRattachement,
  }: RattacherAUneEmployeusePorts) =>
  async ({
    userId,
    source,
    maintenant,
  }: {
    readonly userId: UtilisateurId
    readonly source: SourceDuRattachement
    readonly maintenant: Date
  }): Promise<Result<Rattachement, EchecDeRattacherAUneEmployeuse>> => {
    const rattacher = async (
      identite: IdentiteRetenue,
    ): Promise<Result<Rattachement, EchecDeRattacherAUneEmployeuse>> => {
      if (!identite.success) {
        return identite
      }

      const existante = employeuseExistante(
        await lireLesEmployeusesDuSiret(identite.data.siret),
        identite.data.denomination,
      )
      const employeuseId = existante ?? (await creerLEmployeuse(identite.data))

      await enregistrerLeRattachement({ userId, employeuseId })

      return success({
        _tag: 'Rattachee',
        userId,
        employeuseId,
        employeuseCreee: existante === null ? identite.data : null,
      })
    }

    if (source.siret === null) {
      return success({
        _tag: 'SansRattachement',
        motif: MotifSansRattachement('SiretAbsent'),
      })
    }

    const statut = await lireLeStatutDeConseillerNumerique(userId)

    if (statut._tag === 'CompteInconnu') {
      return failure(UtilisateurIntrouvable())
    }

    if (dispositifFixeLEmployeuse(statut, maintenant)) {
      return success({
        _tag: 'SansRattachement',
        motif: MotifSansRattachement('ConseillerNumeriqueEnPoste'),
      })
    }

    return rattacher(await identiteDuSiret(lireLEtablissement, source.siret))
  }
