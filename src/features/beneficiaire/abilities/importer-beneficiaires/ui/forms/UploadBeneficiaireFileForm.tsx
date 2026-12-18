'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { useSelector } from '@tanstack/react-form'
import classNames from 'classnames'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { z } from 'zod'
import { AnalyseResponseSchema } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import { useEnregistrementDeLAnalyse } from '@/features/beneficiaire/abilities/importer-beneficiaires/ui/hooks/use-analyse-de-l-import'
import {
  hrefDeLAnalyseDeLImport,
  hrefDeLErreurDeLImport,
} from '@/features/beneficiaire/ui/presenters/liens.presenter'
import { handleSubmit, useAppForm } from '@/libraries/formulaire/hooks'
import { isBrowser } from '@/libraries/navigateur'

const UploadBeneficiaireFileFormValidation = z.object({
  file: z
    .instanceof(File, { message: 'Veuillez sélectionner un fichier' })
    .refine(
      (file) =>
        isBrowser ||
        file.type ===
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      {
        message:
          'Veuillez sélectionner un fichier Excel (.xlsx) basé sur le modèle',
      },
    ),
})

const sansFichier: { readonly file: File | null } = { file: null }

const envoyerLeFichier = async (
  fichier: File,
  router: ReturnType<typeof useRouter>,
  enregistrerLAnalyse: ReturnType<typeof useEnregistrementDeLAnalyse>,
) => {
  const formData = new FormData()
  formData.append('file', fichier)

  try {
    const response = await fetch('/coop/mes-beneficiaires/importer/analyse', {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      router.push(hrefDeLErreurDeLImport(response.statusText))
      return
    }

    const analysisData = AnalyseResponseSchema.safeParse(await response.json())

    if (!analysisData.success) {
      router.push(hrefDeLErreurDeLImport(response.statusText))
      return
    }

    enregistrerLAnalyse(analysisData.data)

    router.push(hrefDeLAnalyseDeLImport(analysisData.data.id))
  } catch {
    router.push(`/coop/mes-beneficiaires/importer/erreur`)
  }
}

const UploadBeneficiaireFileForm = () => {
  const router = useRouter()
  const enregistrerLAnalyse = useEnregistrementDeLAnalyse()
  const [isInteractive, setIsInteractive] = useState(false)
  useEffect(() => setIsInteractive(true), [])

  const form = useAppForm({
    validators: { onSubmit: UploadBeneficiaireFileFormValidation },
    defaultValues: sansFichier,
    onSubmit: ({ value }) =>
      value.file === null
        ? Promise.resolve()
        : envoyerLeFichier(value.file, router, enregistrerLAnalyse),
  })

  const isPending = useSelector(form.store, (state) => state.isSubmitting)

  return (
    <form.AppForm>
      <form noValidate onSubmit={handleSubmit(form)}>
        <div className="fr-grid-row fr-grid-row--gutters">
          <div className="fr-col-12 fr-col-md-5">
            <h2 className="fr-h5 fr-text-title--blue-france fr-mb-2v">
              3. Importer le fichier
            </h2>
            <p className="fr-text--sm">
              Une fois le fichier complété, vous pouvez l’importer en cliquant
              sur Parcourir, en le sélectionnant parmi vos dossiers puis en
              cliquant sur Importer.
            </p>
          </div>
          <div className="fr-col-12 fr-col-md-7">
            <div className="fr-border fr-border-radius--16 fr-p-4v">
              <form.AppField name="file">
                {(field) => (
                  <field.File
                    isPending={isPending}
                    label="Importer le fichier"
                    hint="Format Excel (.xlsx)"
                    accept=".xlsx"
                  />
                )}
              </form.AppField>
            </div>
          </div>
        </div>
        <hr className="fr-separator-12v" />
        <div className="fr-btns-group">
          <form.Submit
            isPending={isPending}
            disabled={!isInteractive}
            priority="primary"
          >
            {isPending
              ? 'Analyse en cours...'
              : 'Vérifier le fichier avant import'}
          </form.Submit>
          <Button
            className={classNames('fr-ml-1v', isPending && 'fr-btn--disabled')}
            priority="secondary"
            linkProps={{ href: '/coop/mes-beneficiaires' }}
          >
            Annuler
          </Button>
        </div>
      </form>
    </form.AppForm>
  )
}

export default UploadBeneficiaireFileForm
