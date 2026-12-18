import Button from '@codegouvfr/react-dsfr/Button'

export const RdvHonore = ({
  isCollectif,
  onCreerLeCra,
  onSansCra,
}: {
  isCollectif: boolean
  onCreerLeCra: () => void
  onSansCra: () => void
}) => (
  <div className="fr-border fr-border-radius--8 fr-p-3w fr-mt-1w">
    <div className="fr-flex fr-align-items-center fr-flex-gap-3v">
      <div className="saisie-du-statut-rdv__icone saisie-du-statut-rdv__icone--honore">
        <span className="fr-icon-calendar-check-fill" />
      </div>
      <div>
        <p className="fr-mb-0">
          {isCollectif ? 'Rendez-vous collectif honoré' : 'Rendez-vous honoré'}
        </p>
        <p className="fr-text--xs fr-text-mention--grey fr-mb-0">
          {isCollectif
            ? 'Le rendez-vous collectif a eu lieu'
            : "Le bénéficiaire s'est présenté à son rendez-vous et a été reçu."}
        </p>
      </div>
    </div>

    <hr className="fr-separator fr-separator-1px fr-my-2w" />
    <Button
      className="fr-py-1w fr-width-full"
      priority="tertiary no outline"
      onClick={onCreerLeCra}
      type="button"
    >
      <span className="fr-flex fr-align-items-center fr-justify-content-space-between fr-width-full">
        Renseigner un CRA pour ce RDV
        <span className="fr-icon-edit-line saisie-du-statut-rdv__icone-d-action" />
      </span>
    </Button>
    <hr className="fr-separator fr-separator-1px fr-my-2w" />
    <Button
      className="fr-py-1w fr-width-full"
      priority="tertiary no outline"
      type="button"
      onClick={onSansCra}
    >
      <span className="fr-flex fr-align-items-center fr-justify-content-space-between fr-width-full">
        Je ne souhaite pas compléter de CRA pour ce RDV
        <span className="ri-file-check-line saisie-du-statut-rdv__icone-d-action" />
      </span>
    </Button>
  </div>
)
