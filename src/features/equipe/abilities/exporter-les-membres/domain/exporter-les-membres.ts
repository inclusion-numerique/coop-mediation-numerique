import { failure, type Result, success } from '@/libraries/result'
import {
  ConsultationNonAutorisee,
  type CoordinateurId,
  type CriteresEquipe,
  type Lecteur,
  type LigneEquipe,
  peutConsulterLEquipe,
  profilDe,
  type UtilisateurId,
} from '../../../domain'
import {
  contratEnCours,
  type LigneContrat,
  type MembreAExporter,
} from './contrat-membre'
import type { EchecDeExporterLesMembres } from './errors'
import type { ExporterLesMembresPorts } from './ports'

const membreActuel = ({ statut }: LigneEquipe): boolean =>
  statut.type === 'Actif' || statut.type === 'Inactif'

const sansCoordonnees = (ligne: LigneEquipe): LigneEquipe =>
  ligne.personne.type === 'Inscrite'
    ? {
        ...ligne,
        personne: {
          ...ligne.personne,
          profil: { ...ligne.personne.profil, telephone: null },
        },
        structureEmployeuse: { type: 'Inconnue' },
      }
    : { ...ligne, structureEmployeuse: { type: 'Inconnue' } }

const ligneExportee = (ligne: LigneEquipe): LigneEquipe =>
  membreActuel(ligne) ? ligne : sansCoordonnees(ligne)

const profilExporte = (ligne: LigneEquipe): ReturnType<typeof profilDe> =>
  membreActuel(ligne) ? profilDe(ligne) : null

const utilisateursDe = (lignes: readonly LigneEquipe[]): UtilisateurId[] =>
  lignes.flatMap((ligne) => {
    const profil = profilExporte(ligne)
    return profil === null ? [] : [profil.utilisateurId]
  })

const membreAExporter =
  (
    contrats: ReadonlyMap<UtilisateurId, readonly LigneContrat[]>,
    maintenant: Date,
  ) =>
  (ligne: LigneEquipe): MembreAExporter<LigneEquipe> => {
    const profil = profilExporte(ligne)
    return {
      ligne: ligneExportee(ligne),
      contrat:
        profil === null
          ? null
          : contratEnCours(
              contrats.get(profil.utilisateurId) ?? [],
              maintenant,
            ),
    }
  }

export const exporterLesMembres =
  ({
    lireLesMembresAExporter,
    lireLesContratsDesMembres,
  }: ExporterLesMembresPorts) =>
  async ({
    coordinateurId,
    lecteur,
    criteres,
    maintenant,
  }: {
    readonly coordinateurId: CoordinateurId
    readonly lecteur: Lecteur
    readonly criteres: CriteresEquipe
    readonly maintenant: Date
  }): Promise<
    Result<readonly MembreAExporter<LigneEquipe>[], EchecDeExporterLesMembres>
  > => {
    if (!peutConsulterLEquipe(lecteur)(coordinateurId)) {
      return failure(ConsultationNonAutorisee())
    }

    const lignes = await lireLesMembresAExporter({
      coordinateurId,
      criteres,
      maintenant,
    })

    const contrats = await lireLesContratsDesMembres(utilisateursDe(lignes))

    return success(lignes.map(membreAExporter(contrats, maintenant)))
  }
