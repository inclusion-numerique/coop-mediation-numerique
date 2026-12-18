import Button from '@codegouvfr/react-dsfr/Button'
import { formOptions, useSelector } from '@tanstack/react-form'
import classNames from 'classnames'
import { useRouter } from 'next/navigation'
import { Fragment, type ReactNode, useCallback, useId } from 'react'
import type { CraCollectifData } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/cra-collectif.validation'
import {
  nombreDeGenresNonCommuniques,
  nombreDeStatutsSociauxNonCommuniques,
  nombreDeTranchesDAgeNonCommuniquees,
  participantsAnonymesDefault,
} from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  BeneficiaireComboBox,
  BeneficiaireOptions,
  BeneficiaireSelectedItems,
} from '@/features/activites/ui/forms/saisie/beneficiaire-combo-box.form-options'
import {
  genreLabels,
  genresAffiches as genreValues,
  statutSocialLabels,
  statutsSociauxAffiches as statutSocialValues,
  trancheAgeLabels,
  tranchesAgeAffichees as trancheAgeValues,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import { hrefDeCreationDuBeneficiaire } from '@/features/activites/ui/presenters/liens.presenter'
import type { BeneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import { pluriel } from '@/libraries/pluriel'
import { IconInSquare } from '@/libraries/ui/components'
import { Options } from '@/libraries/ui/primitives'

const valeursDuFormulaire: DefaultValues<CraCollectifData> = {}

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

const NonCommuniqueCount = ({
  count,
  label,
  className,
}: {
  label: string
  count: number
  className?: string
}) => (
  <div className={className}>
    <div className="fr-mt-2v fr-p-4v  fr-border-radius--4 fr-flex fr-justify-content-space-between fr-border-default--grey">
      <p className="fr-text--sm fr-mb-0 fr-text--medium">{label}</p>
      <p className="fr-mb-0">{Math.max(count, 0)}</p>
    </div>
  </div>
)

const ErreurDeDepassement = ({
  id,
  visible,
  children,
}: {
  id: string
  visible: boolean
  children: ReactNode
}) => (
  <div id={id} role="alert">
    {visible && <p className="fr-error-text fr-mt-4v fr-mb-0">{children}</p>}
  </div>
)

const Serie = ({
  titre,
  className,
  depassement,
  erreur,
  children,
}: {
  titre: string
  className?: string
  depassement: boolean
  erreur: string
  children: ReactNode
}) => {
  const erreurId = useId()

  return (
    <fieldset
      className={classNames('fr-fieldset--neutre fr-mt-6v', className)}
      aria-describedby={erreurId}
    >
      <legend
        className={classNames(
          'fr-text--medium fr-mb-1v',
          depassement && 'fr-text-default--error',
        )}
      >
        {titre}
      </legend>
      <div className="fr-display-flow-root">{children}</div>
      <ErreurDeDepassement id={erreurId} visible={depassement}>
        {erreur}
      </ErreurDeDepassement>
    </fieldset>
  )
}

export const BeneficiairesAtelierFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    creerBeneficiaireRetourUrl: string
    beneficiairesProposes: readonly BeneficiaireDuCra[]
  },
  render: ({
    form,
    isPending,
    creerBeneficiaireRetourUrl,
    beneficiairesProposes,
  }) => {
    const router = useRouter()
    const erreurDejaAccompagnesId = useId()

    const participants =
      useSelector(form.store, (state) => state.values.participants) ?? []

    const participantsAnonymes = useSelector(
      form.store,
      (state) => state.values.participantsAnonymes,
    ) ?? { total: 0 }

    const onCreer = () => {
      const creationUrl = hrefDeCreationDuBeneficiaire(
        creerBeneficiaireRetourUrl,
        form.state.values,
      )
      router.push(creationUrl)
    }

    const onGenreStepperChange = useCallback(() => {
      if (!form.state.values.participantsAnonymes) {
        return
      }

      form.setFieldValue(
        'participantsAnonymes.genreNonCommunique',
        nombreDeGenresNonCommuniques(form.state.values.participantsAnonymes),
      )
    }, [form])

    const onTrancheAgeStepperChange = useCallback(() => {
      if (!form.state.values.participantsAnonymes) {
        return
      }
      form.setFieldValue(
        'participantsAnonymes.trancheAgeNonCommunique',
        nombreDeTranchesDAgeNonCommuniquees(
          form.state.values.participantsAnonymes,
        ),
      )
    }, [form])

    const onStatutSocialStepperChange = useCallback(() => {
      if (!form.state.values.participantsAnonymes) {
        return
      }
      form.setFieldValue(
        'participantsAnonymes.statutSocialNonCommunique',
        nombreDeStatutsSociauxNonCommuniques(
          form.state.values.participantsAnonymes,
        ),
      )
    }, [form])

    const onTotalStepperChange = useCallback(
      ({ value = 0 }: { value?: number }) => {
        if (value <= 0) {
          form.setFieldValue(
            'participantsAnonymes',
            participantsAnonymesDefault,
          )
          return
        }
        if (!form.state.values.participantsAnonymes) {
          return
        }

        form.setFieldValue(
          'participantsAnonymes.genreNonCommunique',
          nombreDeGenresNonCommuniques(form.state.values.participantsAnonymes),
        )
        form.setFieldValue(
          'participantsAnonymes.trancheAgeNonCommunique',
          nombreDeTranchesDAgeNonCommuniquees(
            form.state.values.participantsAnonymes,
          ),
        )
        form.setFieldValue(
          'participantsAnonymes.statutSocialNonCommunique',
          nombreDeStatutsSociauxNonCommuniques(
            form.state.values.participantsAnonymes,
          ),
        )
      },
      [form],
    )

    return (
      <div className="fr-my-12v fr-border fr-border-radius--8 fr-width-full">
        <form.AppField name="participants">
          {(field) => (
            <>
              <div className="fr-background-alt--blue-france fr-px-8v fr-py-6v fr-border-radius-top--8 fr-flex fr-flex-gap-8v fr-align-items-center fr-direction-sm-row fr-direction-column">
                <IconInSquare
                  iconId="fr-icon-user-heart-line"
                  size="large"
                  background="fr-background-default--grey"
                />
                <div className="fr-flex-grow-1 fr-width-full">
                  <field.ComboBox
                    isPending={isPending}
                    defaultItems={[...beneficiairesProposes]}
                    {...BeneficiaireComboBox(field.state.value)}
                  >
                    {({
                      getLabelProps,
                      getInputProps,
                      getToggleButtonProps,
                      ...options
                    }) => (
                      <>
                        <field.Input
                          addonEnd={
                            <Button
                              title="Voir la liste des bénéficiaires"
                              aria-label="Voir la liste des bénéficiaires"
                              className="fr-border-left-0"
                              iconId="fr-icon-search-line"
                              {...getToggleButtonProps({ type: 'button' })}
                            />
                          }
                          isConnected={false}
                          isPending={isPending}
                          nativeLabelProps={getLabelProps()}
                          nativeInputProps={{
                            ...getInputProps(),
                            placeholder:
                              'Rechercher parmi vos bénéficiaires enregistrés',
                          }}
                          label={
                            <>
                              {pluriel(
                                participants.length,
                                'Bénéficiaire suivi',
                                'Bénéficiaires suivis',
                              )}{' '}
                              · {participants.length}
                            </>
                          }
                        />
                        <Options {...options} {...BeneficiaireOptions} />
                      </>
                    )}
                  </field.ComboBox>
                  <p className="fr-mb-0">
                    Ou{' '}
                    <button
                      type="button"
                      className="fr-px-1v fr-link fr-text--medium"
                      onClick={onCreer}
                    >
                      Créer un bénéficiaire
                    </button>
                  </p>
                </div>
              </div>
              {(field.state.value?.length ?? 0) > 0 && (
                <>
                  <field.SelectedItems
                    className="fr-px-8v fr-pt-6v fr-pb-8v fr-flex fr-flex-gap-2v fr-flex-wrap"
                    {...BeneficiaireSelectedItems}
                  />
                  <hr className="fr-separator-1px" />
                </>
              )}
            </>
          )}
        </form.AppField>
        <div className="fr-p-8v">
          <form.AppField
            name="participantsAnonymes.total"
            listeners={{ onChange: onTotalStepperChange }}
          >
            {(field) => (
              <>
                <field.Stepper
                  className="fr-grid-row fr-flex-sm fr-align-items-center"
                  classes={{
                    label:
                      'fr-col-12 fr-col-sm-9 fr-mb-0 fr-text--medium fr-my-1v',
                    wrap: 'fr-col-12 fr-col-sm-3 fr-mt-0',
                    nativeInputOrTextArea: 'fr-input--plus-minus',
                  }}
                  label="Bénéficiaires anonymes"
                  addTitle="Ajouter un bénéficiaire anonyme"
                  removeTitle="Retirer un bénéficiaire anonyme"
                  size="small"
                  isPending={isPending}
                />
                {(participantsAnonymes.total ?? 0) > 0 && (
                  <>
                    <p className="fr-text--xs fr-text-mention--grey fr-my-6v">
                      Ajoutez des informations anonymes sur les bénéficiaires
                      que vous ne souhaitez pas enregistrer afin d’enrichir vos
                      statistiques.
                    </p>
                    <form.AppField name="participantsAnonymes.dejaAccompagne">
                      {(field) => (
                        <>
                          <field.StepperStacked
                            classes={
                              (field.state?.value ?? 0) >
                              (participantsAnonymes.total ?? 0)
                                ? { label: 'fr-text-default--error' }
                                : {}
                            }
                            label="Bénéficiaires déjà accompagnés"
                            nativeInputProps={{
                              'aria-describedby': erreurDejaAccompagnesId,
                            }}
                            addTitle="Ajouter un bénéficiaire déjà accompagné"
                            removeTitle="Retirer un bénéficiaire déjà accompagné"
                            max={participantsAnonymes.total ?? 0}
                            isPending={isPending}
                          />
                          <ErreurDeDepassement
                            id={erreurDejaAccompagnesId}
                            visible={
                              (field.state?.value ?? 0) >
                              (participantsAnonymes.total ?? 0)
                            }
                          >
                            Le nombre de bénéficiaires déjà accompagnés
                            renseigné dépasse le nombre de bénéficiaires
                            anonymes
                          </ErreurDeDepassement>
                        </>
                      )}
                    </form.AppField>
                    <Serie
                      titre="Genre"
                      depassement={
                        (participantsAnonymes.genreNonCommunique ?? 0) < 0
                      }
                      erreur="Le nombre de genres renseignés dépasse le nombre de bénéficiaires anonymes"
                    >
                      <div className="fr-grid-row fr-grid-row-sm--gutters">
                        {genreValues.map((genre) => (
                          <Fragment key={genre}>
                            {genre === 'NonCommunique' ? (
                              <NonCommuniqueCount
                                className="fr-col-sm-4 fr-col-12"
                                label={genreLabels[genre]}
                                count={
                                  participantsAnonymes.genreNonCommunique ?? 0
                                }
                              />
                            ) : (
                              <form.AppField
                                name={`participantsAnonymes.genre${genre}`}
                                listeners={{
                                  onChange: onGenreStepperChange,
                                }}
                              >
                                {(field) => (
                                  <field.StepperStacked
                                    classes={{
                                      label: 'fr-mt-1v',
                                    }}
                                    className="fr-col-12 fr-col-sm-4"
                                    label={genreLabels[genre]}
                                    addTitle={`Ajouter un genre ${genreLabels[genre]}`}
                                    removeTitle={`Retirer un genre ${genreLabels[genre]}`}
                                    max={
                                      (participantsAnonymes.genreNonCommunique ??
                                        0) + (field.state.value ?? 0)
                                    }
                                    isPending={isPending}
                                  />
                                )}
                              </form.AppField>
                            )}
                          </Fragment>
                        ))}
                      </div>
                    </Serie>
                    <div className="fr-grid-row fr-grid-row-sm--gutters">
                      <Serie
                        titre="Tranche d’âge"
                        depassement={
                          (participantsAnonymes.trancheAgeNonCommunique ?? 0) <
                          0
                        }
                        erreur="Le nombre de tranches d’âge renseignées dépasse le nombre de bénéficiaires anonymes"
                        className="fr-col-sm-6 fr-col-12"
                      >
                        {trancheAgeValues.map((trancheAge) => (
                          <Fragment key={trancheAge}>
                            {trancheAge === 'NonCommunique' ? (
                              <NonCommuniqueCount
                                label={trancheAgeLabels[trancheAge]}
                                count={
                                  participantsAnonymes.trancheAgeNonCommunique ??
                                  0
                                }
                              />
                            ) : (
                              <form.AppField
                                name={`participantsAnonymes.trancheAge${trancheAge}`}
                                listeners={{
                                  onChange: onTrancheAgeStepperChange,
                                }}
                              >
                                {(field) => (
                                  <field.StepperStacked
                                    label={trancheAgeLabels[trancheAge]}
                                    addTitle={`Ajouter une tranche d’âge ${trancheAgeLabels[trancheAge]}`}
                                    removeTitle={`Retirer une tranche d’âge ${trancheAgeLabels[trancheAge]}`}
                                    max={
                                      (participantsAnonymes.trancheAgeNonCommunique ??
                                        0) + (field.state.value ?? 0)
                                    }
                                    isPending={isPending}
                                  />
                                )}
                              </form.AppField>
                            )}
                          </Fragment>
                        ))}
                      </Serie>
                      <Serie
                        titre="Statut du bénéficiaire"
                        depassement={
                          (participantsAnonymes.statutSocialNonCommunique ??
                            0) < 0
                        }
                        erreur="Le nombre de statuts renseignés dépasse le nombre de bénéficiaires anonymes"
                        className="fr-col-sm-6 fr-col-12"
                      >
                        {statutSocialValues.map((statutSocial) => (
                          <Fragment key={statutSocial}>
                            {statutSocial === 'NonCommunique' ? (
                              <NonCommuniqueCount
                                label={statutSocialLabels[statutSocial]}
                                count={
                                  participantsAnonymes.statutSocialNonCommunique ??
                                  0
                                }
                              />
                            ) : (
                              <form.AppField
                                name={`participantsAnonymes.statutSocial${statutSocial}`}
                                listeners={{
                                  onChange: onStatutSocialStepperChange,
                                }}
                              >
                                {(field) => (
                                  <field.StepperStacked
                                    label={statutSocialLabels[statutSocial]}
                                    addTitle={`Ajouter un statut social ${statutSocialLabels[statutSocial]}`}
                                    removeTitle={`Retirer un statut social ${statutSocialLabels[statutSocial]}`}
                                    max={
                                      (participantsAnonymes.statutSocialNonCommunique ??
                                        0) + (field.state.value ?? 0)
                                    }
                                    isPending={isPending}
                                  />
                                )}
                              </form.AppField>
                            )}
                          </Fragment>
                        ))}
                      </Serie>
                    </div>
                  </>
                )}
              </>
            )}
          </form.AppField>
        </div>
        <hr className="fr-separator-1px" />
        <div className="fr-p-8v fr-flex fr-direction-column fr-direction-md-row fr-flex-gap-2v fr-justify-content-space-between fr-align-items-center">
          <p className="fr-text-mention--grey fr-text--sm fr-mb-0">
            {participants.length}{' '}
            {pluriel(
              participants.length,
              'Bénéficiaire suivi',
              'Bénéficiaires suivis',
            )}
            &nbsp;·&nbsp;{participantsAnonymes.total ?? 0}{' '}
            {pluriel(
              participantsAnonymes.total ?? 0,
              'Bénéficiaire anonyme',
              'Bénéficiaires anonymes',
            )}
          </p>
          <p className="fr-text--lg fr-text--bold fr-mb-0">
            <span className="fr-icon-group-line fr-mr-1w" />
            Total des participants&nbsp;:{' '}
            <span className="fr-text-title--blue-france">
              {participants.length + (participantsAnonymes.total ?? 0)}
            </span>
          </p>
        </div>
      </div>
    )
  },
})
