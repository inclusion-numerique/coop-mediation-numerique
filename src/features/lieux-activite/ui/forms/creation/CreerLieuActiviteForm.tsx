'use client'

import { useSelector } from '@tanstack/react-form'
import { useEffect } from 'react'
import { DisplayOnCartography } from '@/features/lieux-activite/ui/components/DisplayOnCartography'
import {
  handleSubmit,
  useAppForm,
  useHydrated,
} from '@/libraries/formulaire/hooks'
import {
  type CreerLieuActiviteFormData,
  CreerLieuActiviteFormValidation,
  creerLieuActiviteDefaultValues,
} from '../creer-lieu-activite.form-data'
import { AccueilDuPublicFields } from './AccueilDuPublicFields'
import { ActionsDeCreationFields } from './ActionsDeCreationFields'
import { InformationsGeneralesFields } from './InformationsGeneralesFields'
import { ServiceDInclusionNumeriqueFields } from './ServiceDInclusionNumeriqueFields'
import { VisibiliteSurLaCartographieField } from './VisibiliteSurLaCartographieField'

const CreerLieuActiviteForm = ({
  nom,
  annulerHref,
  onAnnuler,
  onCreer,
  onVisiblePourCartographieNationaleChange,
  lienDePriseDeRendezVous,
}: {
  nom?: string | undefined
  annulerHref?: string
  onAnnuler?: () => void
  onCreer: (data: CreerLieuActiviteFormData) => Promise<void>
  onVisiblePourCartographieNationaleChange?: (visible: boolean) => void
  lienDePriseDeRendezVous: string
}) => {
  const form = useAppForm({
    defaultValues: creerLieuActiviteDefaultValues(nom),
    validators: { onSubmit: CreerLieuActiviteFormValidation },
    onSubmit: ({ value }) => onCreer(value),
  })

  const isSubmitting = useSelector(form.store, (state) => state.isSubmitting)
  const isHydrated = useHydrated()
  const isPending = isSubmitting || !isHydrated

  const visiblePourCartographieNationale = useSelector(
    form.store,
    (state) => state.values.visiblePourCartographieNationale,
  )

  useEffect(() => {
    onVisiblePourCartographieNationaleChange?.(visiblePourCartographieNationale)
  }, [
    onVisiblePourCartographieNationaleChange,
    visiblePourCartographieNationale,
  ])

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <div className="fr-border fr-border-radius--8">
          <h2
            id="informations-generales"
            className="fr-text-title--blue-france fr-h4 fr-p-4w fr-mb-0"
          >
            Informations générales
          </h2>
          <hr className="fr-separator fr-separator-1px" />
          <InformationsGeneralesFields
            form={form}
            isPending={isPending}
            className="fr-p-4w"
          />
        </div>

        <div className="fr-border fr-border-radius--8 fr-mt-6v fr-mb-6v">
          <DisplayOnCartography />
          <hr className="fr-separator fr-separator-1px" />
          <VisibiliteSurLaCartographieField form={form} isPending={isPending} />

          {visiblePourCartographieNationale && (
            <>
              <hr className="fr-separator-1px" />
              <AccueilDuPublicFields
                form={form}
                isPending={isPending}
                lienDePriseDeRendezVous={lienDePriseDeRendezVous}
              />
              <ServiceDInclusionNumeriqueFields
                form={form}
                isPending={isPending}
              />
            </>
          )}
        </div>

        <ActionsDeCreationFields
          form={form}
          isPending={isPending}
          onAnnuler={onAnnuler}
          annulerHref={annulerHref}
        />
      </form>
    </form.AppForm>
  )
}

export default CreerLieuActiviteForm
