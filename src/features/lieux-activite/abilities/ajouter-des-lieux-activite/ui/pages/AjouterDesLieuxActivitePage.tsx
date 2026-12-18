'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useSelector } from '@tanstack/react-form'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import CreerLieuActiviteForm from '@/features/lieux-activite/ui/forms/creation/CreerLieuActiviteForm'
import {
  type CreerLieuActiviteFormData,
  donneesDeCreation,
} from '@/features/lieux-activite/ui/forms/creer-lieu-activite.form-data'
import {
  type MesureDesLieux,
  mesureDeLAjout,
} from '@/features/lieux-activite/ui/presenters/mesures-des-lieux.presenter'
import { geocoderPrecisement } from '@/libraries/ban'
import {
  handleSubmit,
  useAppForm,
  useHydrated,
} from '@/libraries/formulaire/hooks'
import { routeConstruite } from '@/libraries/nextjs'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { createToast } from '@/libraries/ui/toast'
import { AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY } from '../../action/ajouter-des-lieux-activite.key'
import { CREER_UN_LIEU_KEY } from '../../action/creer-un-lieu.key'
import { ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY } from '../../action/enregistrer-la-selection.key'
import { PanierDeLieux } from '../components/PanierDeLieux'
import { RechercheDeLieu } from '../components/RechercheDeLieu'
import { LieuAAjouterComboBox } from '../forms/LieuAAjouterComboBox'
import {
  type LieuAuPanier,
  lieuCree,
  selectionner,
} from '../forms/panier.form-data'
import {
  PanierValidation,
  type ValeursDuPanier,
} from '../forms/panier.validation'
import { AJOUTER_DES_LIEUX_ACTIVITE_ECHECS } from '../labels/ajouter-des-lieux-activite-echecs.labels'
import { CREER_UN_LIEU_ECHECS } from '../labels/creer-un-lieu-echecs.labels'
import { ENREGISTRER_LA_SELECTION_ECHECS } from '../labels/enregistrer-la-selection-echecs.labels'
import { destination } from '../presenters/destination.presenter'

export type IssueDeLaSelection =
  | { readonly _tag: 'Ajout'; readonly retourHref: string }
  | { readonly _tag: 'Selection'; readonly suivantHref: string }

const mesurerLesLieux: Mesurer<MesureDesLieux> = mesurer

const erreur = (message: string) => createToast({ priority: 'error', message })

const enregistrerLAjout = async (
  lieux: LieuAuPanier[],
  retourHref: string,
): Promise<string | null> => {
  const resultat = await inject(AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY)({
    lieux,
  })

  if (!resultat.success) {
    erreur(AJOUTER_DES_LIEUX_ACTIVITE_ECHECS[resultat.error.code])
    return null
  }

  mesurerLesLieux(
    mesureDeLAjout({ provenance: 'existing', nombre: lieux.length }),
  )

  createToast({
    priority: 'success',
    message:
      lieux.length === 1
        ? 'Le lieu d’activité a bien été ajouté'
        : `Les ${lieux.length} lieux d’activité ont bien été ajoutés.`,
  })

  return destination(lieux, resultat.data.lieux, retourHref)
}

const enregistrerLaSelection = async (
  lieux: LieuAuPanier[],
  suivantHref: string,
): Promise<string | null> => {
  const resultat = await inject(ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY)({
    lieux,
  })

  if (!resultat.success) {
    erreur(ENREGISTRER_LA_SELECTION_ECHECS[resultat.error.code])
    return null
  }

  return suivantHref
}

export const AjouterDesLieuxActivitePage = ({
  lieuxInitiaux = [],
  issue,
  lienDePriseDeRendezVous,
}: {
  lieuxInitiaux?: LieuAuPanier[]
  issue: IssueDeLaSelection
  lienDePriseDeRendezVous: string
}) => {
  const router = useRouter()
  const [enCreation, setEnCreation] = useState<string | null>(null)
  const [rechercheError, setRechercheError] = useState<string | null>(null)

  const valeursInitiales: ValeursDuPanier = {
    lieux: lieuxInitiaux,
    recherche: null,
  }
  const form = useAppForm({
    validators: { onSubmit: PanierValidation },
    defaultValues: valeursInitiales,
    onSubmit: async ({ value }) => {
      const suite =
        issue._tag === 'Ajout'
          ? await enregistrerLAjout(value.lieux, issue.retourHref)
          : await enregistrerLaSelection(value.lieux, issue.suivantHref)

      if (suite == null) {
        return
      }

      router.push(routeConstruite(suite))
      router.refresh()
    },
  })

  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting)
  const panierError = useSelector(
    form.store,
    (state) => state.fieldMeta.lieux?.errors.at(0)?.message,
  )
  const isHydrated = useHydrated()
  const isPending = isSubmitting || !isHydrated

  const creer = async (valeur: CreerLieuActiviteFormData) => {
    const { adresseBan, ...donnees } = donneesDeCreation(valeur)
    if (adresseBan == null) {
      return
    }

    const resultat = await inject(CREER_UN_LIEU_KEY)({ ...donnees, adresseBan })

    if (!resultat.success) {
      erreur(CREER_UN_LIEU_ECHECS[resultat.error.code])
      return
    }

    mesurerLesLieux(mesureDeLAjout({ provenance: 'new', nombre: 1 }))
    form.pushFieldValue(
      'lieux',
      lieuCree({ id: resultat.data.id, nom: donnees.nom, adresseBan }),
    )
    setEnCreation(null)
    createToast({
      priority: 'success',
      message:
        'Le lieu d’activité a bien été créé et ajouté à votre sélection.',
    })
  }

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
              onSelect={async (item) => {
                const issue = await selectionner(geocoderPrecisement)(
                  form.state.values.lieux,
                  item,
                )

                form.setFieldValue('recherche', null)
                setRechercheError(issue.success ? null : issue.error)

                if (issue.success) {
                  form.pushFieldValue('lieux', issue.data)
                }
              }}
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
