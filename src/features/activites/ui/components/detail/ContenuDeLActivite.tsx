import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'
import { BeneficiaireDeLActivite } from './BeneficiaireDeLActivite'
import { NotesDuDetail } from './NotesDuDetail'
import { ParticipantsDeLActivite } from './ParticipantsDeLActivite'
import { RendezVousDeLActivite } from './RendezVousDeLActivite'
import { Rubriques } from './Rubriques'

export const ContenuDeLActivite = ({
  detail,
  retour,
}: {
  detail: DetailDActivite
  retour: string
}) => (
  <>
    <BeneficiaireDeLActivite detail={detail} retour={retour} />
    <ParticipantsDeLActivite detail={detail} retour={retour} />
    <RendezVousDeLActivite detail={detail} />
    <hr className="fr-separator-6v" />
    <Rubriques rubriques={detail.rubriques} />
    {detail.demarche !== null && detail.demarche.length > 0 && (
      <>
        <hr className="fr-separator-6v" />
        <p className="fr-text-mention--grey fr-text--xs fr-mb-4v fr-text--bold fr-text--uppercase">
          <span className="fr-icon-draft-line fr-icon--sm fr-mr-1w" />
          Informations sur la démarche administrative
        </p>
        <Rubriques rubriques={detail.demarche} />
      </>
    )}
    <NotesDuDetail notes={detail.notes} className="notes-de-l-activite" />
  </>
)
