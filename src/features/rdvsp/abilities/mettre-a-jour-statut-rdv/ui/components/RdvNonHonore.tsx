import Button from '@codegouvfr/react-dsfr/Button'
import type { StatutSaisi } from '../hooks/use-saisie-du-statut'

export const RdvNonHonore = ({
  onChoisir,
}: {
  onChoisir: (statut: StatutSaisi) => void
}) => (
  <div className="fr-border fr-border-radius--8 fr-p-3w">
    <div className="fr-flex fr-align-items-center fr-flex-gap-3v">
      <div className="saisie-du-statut-rdv__icone saisie-du-statut-rdv__icone--non-honore">
        <span className="fr-icon-calendar-close-fill fr-icon--sm" aria-hidden />
      </div>
      <div>
        <p className="fr-mb-0">Le RDV n'a pas pu être honoré</p>
        <p className="fr-text--xs fr-text-mention--grey fr-mb-0">
          Sélectionnez le motif
        </p>
      </div>
    </div>

    <hr className="fr-separator fr-separator-1px fr-my-2w" />
    <Button
      className="fr-py-1w fr-width-full"
      priority="tertiary no outline"
      onClick={() => onChoisir('noshow')}
      type="button"
    >
      <span className="fr-flex fr-align-items-center fr-justify-content-space-between fr-width-full">
        Absence non excusée
        <span
          className="ri-user-forbid-line saisie-du-statut-rdv__icone-d-action"
          aria-hidden
        />
      </span>
    </Button>
    <hr className="fr-separator fr-separator-1px fr-my-2w" />

    <Button
      className="fr-py-1w fr-width-full"
      priority="tertiary no outline"
      onClick={() => onChoisir('excused')}
      type="button"
    >
      <span className="fr-flex fr-align-items-center fr-justify-content-space-between fr-width-full">
        Rendez-vous annulé à l'initiative du bénéficiaire
        <span
          className="ri-user-unfollow-line saisie-du-statut-rdv__icone-d-action"
          aria-hidden
        />
      </span>
    </Button>
    <hr className="fr-separator fr-separator-1px fr-my-2w" />

    <Button
      className="fr-py-1w fr-width-full"
      priority="tertiary no outline"
      onClick={() => onChoisir('revoked')}
      type="button"
    >
      <span className="fr-flex fr-align-items-center fr-justify-content-space-between fr-width-full">
        Rendez-vous annulé à l'initiative du service
        <span
          className="ri-calendar-close-line saisie-du-statut-rdv__icone-d-action"
          aria-hidden
        />
      </span>
    </Button>
  </div>
)
