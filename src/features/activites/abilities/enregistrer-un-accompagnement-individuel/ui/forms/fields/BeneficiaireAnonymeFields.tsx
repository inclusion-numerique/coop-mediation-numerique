import Button from '@codegouvfr/react-dsfr/Button'
import { formOptions } from '@tanstack/react-form'
import type { CraIndividuelData } from '@/features/activites/abilities/enregistrer-un-accompagnement-individuel/ui/forms/cra-individuel.validation'
import {
  CommuneComboBox,
  CommuneOptions,
} from '@/features/activites/ui/forms/saisie/commune-combo-box.form-options'
import type {
  Genre,
  StatutSocial,
  TrancheAge,
} from '@/features/activites/ui/labels/libelles/profil.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withForm } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { Options } from '@/libraries/ui/primitives'

const valeursDuFormulaire: DefaultValues<CraIndividuelData> & {
  mediateurId: string
} = { mediateurId: '' }

const options = formOptions({
  defaultValues: valeursDuFormulaire,
})

export const BeneficiaireAnonymeFields = withForm({
  ...options,
  props: {} as {
    isPending: boolean
    genreOptions: SelectOption<Genre>[]
    trancheAgeOptions: SelectOption<TrancheAge>[]
    statutSocialOptions: SelectOption<StatutSocial>[]
  },
  render: ({
    form,
    isPending,
    genreOptions,
    trancheAgeOptions,
    statutSocialOptions,
  }) => {
    return (
      <>
        <h2 className="fr-h3 fr-mb-1v fr-text-title--blue-france">
          Informations optionnelles sur le bénéficiaire
        </h2>
        <p className="fr-text--xs fr-text-mention--grey fr-mb-12v">
          Vous pouvez renseigner des informations anonymes sur le bénéficiaire
          pour compléter vos statistiques.
        </p>
        <form.AppField name="beneficiaire.dejaAccompagne">
          {(field) => (
            <field.Checkbox
              className="fr-mb-8v"
              isPending={isPending}
              isTiled={false}
              options={[
                {
                  label: (
                    <span className="fr-flex">
                      J’ai déjà accompagné ce bénéficiaire{' '}
                      <Button
                        className="fr-px-1v fr-ml-1v fr-mt-n1v fr-no-print"
                        title="Plus d’information à propos des bénéficiaires déjà accompagnés"
                        aria-label="Plus d’information à propos des bénéficiaires déjà accompagnés"
                        priority="tertiary no outline"
                        size="small"
                        type="button"
                        aria-describedby="tooltip-beneficiaire-deja-accompagne"
                      >
                        <span
                          className="ri-information-line fr-text--lg"
                          aria-hidden
                        />
                      </Button>
                      <span
                        className="fr-tooltip fr-placement"
                        id="tooltip-beneficiaire-deja-accompagne"
                        role="tooltip"
                        aria-hidden
                      >
                        Cette case à cocher permet, lorsque vous filtrez vos
                        statistiques sur une période donnée, de compter le
                        nombre de nouveaux bénéficiaires sur cette période
                      </span>
                    </span>
                  ),
                  value: true,
                },
              ]}
            />
          )}
        </form.AppField>
        <form.AppField name="beneficiaire.communeResidence">
          {(field) => (
            <field.ComboBox isPending={isPending} {...CommuneComboBox}>
              {({
                getLabelProps,
                getInputProps,
                setInputValue,
                getToggleButtonProps,
                ...options
              }) => (
                <div className="fr-mb-12v">
                  <field.Input
                    addonEnd={
                      <Button
                        title="Voir la liste des communes"
                        aria-label="Voir la liste des communes"
                        className="fr-border-left-0 fr-py-7v fr-pl-4v"
                        style={{ width: 56, maxWidth: 56, minWidth: 56 }}
                        iconId="fr-icon-search-line"
                        {...getToggleButtonProps({ type: 'button' })}
                      />
                    }
                    addinEnd={
                      field.state.value != null && (
                        <Button
                          title="Désélectionner la commune"
                          aria-label="Désélectionner la commune"
                          type="button"
                          iconId="fr-icon-close-line"
                          priority="tertiary no outline"
                          className="fr-mt-2v fr-mr-2v"
                          onClick={() => {
                            field.setValue(null)
                            setInputValue('')
                          }}
                        />
                      )
                    }
                    isPending={isPending}
                    isConnected={false}
                    nativeLabelProps={getLabelProps()}
                    classes={{ nativeInputOrTextArea: 'fr-input--tall' }}
                    nativeInputProps={{
                      ...getInputProps(),
                      placeholder:
                        'Rechercher une commune par son nom ou son code postal',
                    }}
                    label="Commune de résidence du bénéficiaire"
                  />
                  <Options {...options} {...CommuneOptions} />
                </div>
              )}
            </field.ComboBox>
          )}
        </form.AppField>
        <form.AppField name="beneficiaire.genre">
          {(field) => (
            <field.RadioButtons
              className="fr-flex-basis-0 fr-flex-grow-1 fr-mb-12v"
              classes={{
                content: 'fr-display-grid fr-grid--3x1 fr-grid-gap-2v',
              }}
              isPending={isPending}
              options={genreOptions}
              orientation="horizontal"
              legend="Genre"
            />
          )}
        </form.AppField>
        <div className="fr-flex fr-flex-gap-12v">
          <div className="fr-flex-basis-0 fr-flex-grow-1">
            <form.AppField name="beneficiaire.trancheAge">
              {(field) => (
                <field.RadioButtons
                  classes={{
                    content: 'fr-flex fr-direction-column fr-flex-gap-3v',
                  }}
                  isPending={isPending}
                  options={trancheAgeOptions}
                  legend="Tranche d’âge"
                />
              )}
            </form.AppField>
          </div>
          <div className="fr-flex-basis-0 fr-flex-grow-1">
            <form.AppField name="beneficiaire.statutSocial">
              {(field) => (
                <field.RadioButtons
                  classes={{
                    content: 'fr-flex fr-direction-column fr-flex-gap-3v',
                  }}
                  isPending={isPending}
                  options={statutSocialOptions}
                  legend="Statut du bénéficiaire"
                />
              )}
            </form.AppField>
          </div>
        </div>
      </>
    )
  },
})
