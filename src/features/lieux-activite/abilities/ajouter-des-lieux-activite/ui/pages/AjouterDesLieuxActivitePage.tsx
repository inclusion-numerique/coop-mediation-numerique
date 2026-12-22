'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import Link from 'next/link'
import CreerLieuActiviteForm from '@/features/lieux-activite/ui/forms/creation/CreerLieuActiviteForm'
import { handleSubmit } from '@/libraries/formulaire/hooks'
import { PanierDeLieux } from '../components/PanierDeLieux'
import { RechercheDeLieu } from '../components/RechercheDeLieu'
import { LieuAAjouterComboBox } from '../forms/LieuAAjouterComboBox'
import type { LieuAuPanier } from '../forms/panier.form-data'
import {
  type IssueDeLaSelection,
  useChoixDUnLieu,
  useCreationDUnLieu,
  useFormulaireDuPanier,
} from '../hooks/use-panier-de-lieux'

export const AjouterDesLieuxActivitePage = ({
  lieuxInitiaux = [],
  issue,
  lienDePriseDeRendezVous,
}: {
  lieuxInitiaux?: LieuAuPanier[]
  issue: IssueDeLaSelection
  lienDePriseDeRendezVous: string
}) => {
  const { form, isPending, panierError } = useFormulaireDuPanier({
    lieuxInitiaux,
    issue,
  })
  const { enCreation, setEnCreation, creer } = useCreationDUnLieu(form)
  const { rechercheError, choisir } = useChoixDUnLieu(form)

  if (enCreation != null) {
    return (
      <CreerLieuActiviteForm
        nom={enCreation}
        onAnnuler={() => setEnCreation(null)}
        onCreer={creer}
        lienDePriseDeRendezVous={lienDePriseDeRendezVous}
      />
    )
  }

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <form.Field name="lieux" mode="array">
          {(field) => (
            <PanierDeLieux
              lieux={field.state.value ?? []}
              onRetirer={(index) => field.removeValue(index)}
            />
          )}
        </form.Field>

        <form.AppField name="recherche">
          {(field) => (
            <field.ComboBox
              isPending={isPending}
              onSelect={choisir}
              {...LieuAAjouterComboBox}
            >
              {(rendu) => (
                <RechercheDeLieu
                  {...rendu}
                  isPending={isPending}
                  onCreer={setEnCreation}
                  erreur={panierError ?? rechercheError ?? undefined}
                />
              )}
            </field.ComboBox>
          )}
        </form.AppField>

        <div className="fr-mt-2v">
          <Link
            className="fr-link fr-link--sm"
            href="https://annuaire-entreprises.data.gouv.fr/"
            target="_blank"
            rel="noreferrer"
          >
            Retrouvez votre SIRET sur l’Annuaire des Entreprises
          </Link>
        </div>

        <hr className="fr-separator-12v" />

        {issue._tag === 'Ajout' ? (
          <div className="fr-btns-group">
            <form.Submit isPending={isPending}>Ajouter</form.Submit>
            <Button
              linkProps={{ href: issue.retourHref }}
              priority="tertiary"
              className="fr-mb-0 fr-mt-4v"
            >
              Annuler
            </Button>
          </div>
        ) : (
          <div className="fr-btns-group fr-btns-group--lg">
            <form.Submit isPending={isPending}>Suivant</form.Submit>
          </div>
        )}
      </form>
    </form.AppForm>
  )
}
