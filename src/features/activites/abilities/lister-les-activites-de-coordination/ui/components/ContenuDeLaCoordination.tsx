import { NotesDuDetail } from '@/features/activites/ui/components/detail/NotesDuDetail'
import type { DetailDeCoordination } from '../presenters/liste-des-coordinations.presenter'
import { ActionsSurLaCoordination } from './ActionsSurLaCoordination'
import { ResumeDeLaCoordination } from './ResumeDeLaCoordination'

export const ContenuDeLaCoordination = ({
  detail,
  lienDuCra,
  retour,
  onSupprimer,
}: {
  detail: DetailDeCoordination
  lienDuCra: string
  retour: string
  onSupprimer: () => void
}) => (
  <>
    <ResumeDeLaCoordination detail={detail} />
    <ActionsSurLaCoordination
      lienDuCra={lienDuCra}
      retour={retour}
      onSupprimer={onSupprimer}
    />
    <hr className="fr-separator-6v" />
    <div className="fr-flex fr-direction-column fr-flex-gap-3v">
      {detail.rubriques.map(({ titre, elements }) => (
        <div key={titre}>
          <p className="fr-text-mention--grey fr-text--sm fr-mb-0">{titre}</p>
          <ul className="fr-text--sm fr-mb-0">
            {elements.map((element) => (
              <li key={element}>{element}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <NotesDuDetail notes={detail.notes} className="fr-text--sm" />
  </>
)
