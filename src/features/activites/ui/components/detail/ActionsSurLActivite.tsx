import Button from '@codegouvfr/react-dsfr/Button'

export const ActionsSurLActivite = ({
  lienDuCra,
  retour,
  onSupprimer,
}: {
  lienDuCra: string
  retour: string
  onSupprimer: () => void
}) => (
  <>
    <hr className="fr-separator-6v" />
    <div className="fr-flex fr-flex-gap-2v">
      <Button
        iconId="fr-icon-edit-line"
        linkProps={{
          href: `${lienDuCra}?retour=${encodeURIComponent(retour)}`,
        }}
        size="small"
      >
        Modifier
      </Button>
      <Button
        iconId="ri-file-copy-line"
        className="fr-px-2v"
        priority="secondary"
        size="small"
        linkProps={{
          href: `${lienDuCra}/dupliquer?retour=${encodeURIComponent(retour)}`,
        }}
      >
        <span className="bouton-dupliquer__libelle">Dupliquer</span>
      </Button>
      <Button
        type="button"
        iconId="fr-icon-delete-bin-line"
        priority="secondary"
        title="Supprimer"
        size="small"
        onClick={onSupprimer}
      >
        Supprimer
      </Button>
    </div>
  </>
)
