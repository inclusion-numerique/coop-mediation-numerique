import {
  LieuIntrouvable,
  type UtilisateurId,
} from '@/features/inscription/domain'
import { failure, type Result, success } from '@/libraries/result'
import type { EmployeuseEnLieu } from './employeuse-en-lieu'
import {
  AdresseNonReconnue,
  type EchecDAjouterStructureEmployeuseEnLieu,
  EmployeuseIntrouvable,
  EmployeuseSansDenomination,
  ServiceAdresseIndisponible,
} from './errors'
import { lieuALAdresseConnue, lieuGeocode } from './lieu-depuis-employeuse'
import type {
  AjouterStructureEmployeuseEnLieuPorts,
  EmployeuseLue,
  Geocodage,
  TraceDeLEmployeuse,
} from './ports'

type Issue<Destination> = Result<
  EmployeuseEnLieu<Destination>,
  EchecDAjouterStructureEmployeuseEnLieu
>

type Contexte<Destination> = {
  readonly ports: AjouterStructureEmployeuseEnLieuPorts<Destination>
  readonly userId: UtilisateurId
  readonly employeuse: EmployeuseLue
  readonly trace: TraceDeLEmployeuse
  readonly maintenant: Date
}

const detacherDesLieux = async <Destination>({
  ports,
  userId,
  employeuse,
  trace,
  maintenant,
}: Contexte<Destination>): Promise<Issue<Destination>> => {
  const lieu = lieuALAdresseConnue({ employeuse, maintenant })

  if (lieu === null) {
    return success({
      _tag: 'DetacheeDesLieux',
      lieu,
      trace,
      lieuDetache: null,
    })
  }

  const { data: lieuDetache } = await ports.lieuCorreleAuLieuDecrit({ lieu })

  if (lieuDetache !== null) {
    await ports.detacherDuLieu({
      utilisateurId: userId,
      lieuId: lieuDetache,
      trace,
      maintenant,
    })
  }

  return success({ _tag: 'DetacheeDesLieux', lieu, trace, lieuDetache })
}

const geocodageDeLEmployeuse = async <Destination>(
  ports: AjouterStructureEmployeuseEnLieuPorts<Destination>,
  employeuseId: EmployeuseLue['id'],
): Promise<Geocodage> => {
  const adresse = await ports.lireLAdresseDeLEmployeuse(employeuseId)
  return adresse === null
    ? { _tag: 'AdresseInconnue' }
    : ports.geocoderLAdresse(adresse)
}

const rattacherCommeLieu = async <Destination>({
  ports,
  userId,
  employeuse,
  trace,
  maintenant,
}: Contexte<Destination>): Promise<Issue<Destination>> => {
  const employeuseId = employeuse.id
  const nom = employeuse.denomination

  if (nom === null) {
    return failure(EmployeuseSansDenomination(employeuseId))
  }

  const geocodage = await geocodageDeLEmployeuse(ports, employeuseId)

  if (geocodage._tag === 'ServiceIndisponible') {
    return failure(ServiceAdresseIndisponible(employeuseId))
  }

  if (geocodage._tag === 'AdresseInconnue') {
    return failure(AdresseNonReconnue(employeuseId))
  }

  const lieu = lieuGeocode({
    employeuse,
    nom,
    adresseBan: geocodage.adresse,
    maintenant,
  })

  const { data: destination } = await ports.destinationDuLieuDecrit({ lieu })

  const rattachement = await ports.rattacherAuLieuDecrit({
    utilisateurId: userId,
    destination,
    trace,
    maintenant,
  })

  if (rattachement._tag === 'LieuDisparu') {
    return failure(LieuIntrouvable(rattachement.lieuId))
  }

  return success({ _tag: 'RattacheeCommeLieu', lieu, trace, destination })
}

export const ajouterStructureEmployeuseEnLieu =
  <Destination>(ports: AjouterStructureEmployeuseEnLieuPorts<Destination>) =>
  async ({
    userId,
    estLieuActivite,
    maintenant,
  }: {
    readonly userId: UtilisateurId
    readonly estLieuActivite: boolean
    readonly maintenant: Date
  }): Promise<Issue<Destination>> => {
    const actuelle = await ports.consulterEmployeuseActuelle({ userId })

    if (actuelle === null) {
      return failure(EmployeuseIntrouvable(userId))
    }

    const { employeuse } = actuelle
    const contexte = {
      ports,
      userId,
      employeuse,
      trace: { userId, structureId: employeuse.id },
      maintenant,
    }

    return estLieuActivite
      ? rattacherCommeLieu(contexte)
      : detacherDesLieux(contexte)
  }
