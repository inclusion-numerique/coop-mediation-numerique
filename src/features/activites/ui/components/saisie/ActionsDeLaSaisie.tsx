import Button from '@codegouvfr/react-dsfr/Button'
import { Submit } from '@/libraries/formulaire/form-components'

export const ActionsDeLaSaisie = ({
  isPending,
  retour,
}: {
  isPending: boolean
  retour?: string | undefined
}) => (
  <div className="fr-btns-group fr-mt-12v fr-mb-30v">
    <Submit isPending={isPending}>Enregistrer l’activité</Submit>
    <Button priority="secondary" linkProps={{ href: retour ?? '/coop' }}>
      Annuler
    </Button>
  </div>
)
