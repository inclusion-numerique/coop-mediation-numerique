'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import Notice from '@codegouvfr/react-dsfr/Notice'
import { useSelector } from '@tanstack/react-form'
import { useState } from 'react'
import {
  adresseNonVerifiableMessage,
  SANS_SIRET_A_LA_MAIN,
} from '@/features/lieux-activite/ui/labels/adresse-non-verifiable.labels'
import { typologieStructureOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import {
  geocoderPrecisement,
  SERVICE_ADRESSE_INDISPONIBLE,
  siIndisponible,
} from '@/libraries/ban'
import {
  AdresseBanComboBox,
  AdresseBanOptions,
} from '@/libraries/ban/composants'
import { withForm } from '@/libraries/formulaire/hooks'
import { optionsWithEmptyValue } from '@/libraries/ui'
import { RedAsterisk } from '@/libraries/ui/form'
import { Options } from '@/libraries/ui/primitives'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'
import { SiretSearchComboBox, SiretSearchOptions } from './SiretSearchComboBox'

const proprietes: {
  isPending: boolean
  hasActiveEmployees?: boolean
} = { isPending: false }

export const InformationsGeneralesEditionFields = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending, hasActiveEmployees }) => {
    const noSiret = useSelector(
      form.store,
      (state) => state.values.noSiret === true,
    )
    const siretSearch = useSelector(
      form.store,
      (state) => state.values.siretSearch,
    )
    const [siretSearchError, setSiretSearchError] = useState<string | null>(
      null,
    )

    const protectedFieldsDisabled = hasActiveEmployees || isPending

    return (
      <div className="fr-mb-4w">
        {hasActiveEmployees && (
          <Notice
            className="fr-notice--flex fr-align-items-center fr-mb-4v"
            title={
              <span className="fr-text--sm fr-text--regular fr-text-default--grey">
                Cette structure emploie des médiateurs. Le nom, l'adresse et le
                SIRET ne peuvent pas être modifiés.
              </span>
            }
          />
        )}

        <form.AppField name="siretSearch">
          {(field) => (
            <field.ComboBox
              isPending={isPending}
              onSelect={async (item) => {
                setSiretSearchError(null)
                form.setFieldValue('adresseBan', null)
                const adresseBan = await geocoderPrecisement(item).catch(
                  siIndisponible('indisponible' as const),
                )
                if (adresseBan === 'indisponible') {
                  form.setFieldValue('siretSearch', null)
                  setSiretSearchError(SERVICE_ADRESSE_INDISPONIBLE)
                  return
                }
                if (!adresseBan) {
                  form.setFieldValue('siretSearch', null)
                  setSiretSearchError(
                    adresseNonVerifiableMessage(item, SANS_SIRET_A_LA_MAIN),
                  )
                  return
                }
                form.setFieldValue('nom', item.nom)
                form.setFieldValue('adresseBan', adresseBan)
              }}
              {...SiretSearchComboBox}
            >
              {({
                getLabelProps,
                getInputProps,
                getToggleButtonProps,
                setInputValue,
                ...optionsProps
              }) => (
                <>
                  <field.Input
                    addonEnd={
                      <Button
                        title="Rechercher"
                        aria-label="Rechercher"
                        className="fr-border-left-0 fr-pl-3v"
                        style={{ width: 48, maxWidth: 48, minWidth: 48 }}
                        iconId="fr-icon-search-line"
                        disabled={protectedFieldsDisabled || noSiret}
                        {...getToggleButtonProps({ type: 'button' })}
                      />
                    }
                    addinEnd={
                      field.state.value != null &&
                      !protectedFieldsDisabled &&
                      !noSiret && (
                        <Button
                          title="Vider la recherche"
                          aria-label="Vider la recherche"
                          type="button"
                          iconId="fr-icon-close-line"
                          priority="tertiary no outline"
                          className="fr-border-top fr-border-bottom"
                          onClick={() => {
                            field.setValue(null)
                            setInputValue('')
                          }}
                        />
                      )
                    }
                    isConnected={false}
                    isPending={protectedFieldsDisabled || noSiret}
                    nativeLabelProps={getLabelProps()}
                    nativeInputProps={{
                      ...getInputProps(),
                      style: noSiret
                        ? { backgroundColor: 'var(--background-disabled-grey)' }
                        : undefined,
                    }}
                    label={
                      <>
                        Nom ou SIRET du lieu d’activité
                        {!noSiret && (
                          <>
                            {' '}
                            <RedAsterisk />
                          </>
                        )}
                      </>
                    }
                  />
                  <Options
                    className="fr-mt-n4v"
                    {...optionsProps}
                    {...SiretSearchOptions}
                  />
                </>
              )}
            </field.ComboBox>
          )}
        </form.AppField>

        {!noSiret && siretSearchError && (
          <p className="fr-text-default--error fr-text--sm">
            {siretSearchError}
          </p>
        )}

        {!hasActiveEmployees && (
          <>
            <form.AppField
              name="noSiret"
              listeners={{
                onChange: () =>
                  form.reset(form.state.values, { keepDefaultValues: true }),
              }}
            >
              {(field) => (
                <field.Checkbox
                  className="fr-mt-8v fr-mb-6v"
                  isPending={isPending}
                  isTiled={false}
                  options={[
                    {
                      label: 'Il n’y a pas de SIRET pour ce lieu',
                      value: true,
                    },
                  ]}
                />
              )}
            </form.AppField>
            <hr />
          </>
        )}

        <p className="fr-text--sm fr-text-mention--grey">
          Les champs avec <RedAsterisk /> sont obligatoires.
        </p>

        {noSiret ? (
          <form.AppField name="nom">
            {(field) => (
              <field.Input
                isPending={protectedFieldsDisabled}
                label={
                  <>
                    Nom du lieu d'activité <RedAsterisk />
                  </>
                }
              />
            )}
          </form.AppField>
        ) : (
          <form.AppField name="nomUsage">
            {(field) => (
              <field.Input
                isPending={isPending}
                label="Nom du lieu d'activité"
                hintText={
                  siretSearch
                    ? `${siretSearch.nom} (${siretSearch.siret})`
                    : undefined
                }
              />
            )}
          </form.AppField>
        )}

        {noSiret ? (
          <>
            <form.AppField name="adresseBan">
              {(field) => (
                <field.ComboBox
                  isPending={protectedFieldsDisabled}
                  {...AdresseBanComboBox}
                >
                  {({
                    getLabelProps,
                    getInputProps,
                    getToggleButtonProps,
                    setInputValue,
                    ...optionsProps
                  }) => (
                    <>
                      <field.Input
                        addonEnd={
                          <Button
                            title="Rechercher"
                            aria-label="Rechercher"
                            className="fr-border-left-0 fr-pl-3v"
                            style={{ width: 48, maxWidth: 48, minWidth: 48 }}
                            iconId="fr-icon-search-line"
                            disabled={protectedFieldsDisabled}
                            {...getToggleButtonProps({ type: 'button' })}
                          />
                        }
                        addinEnd={
                          field.state.value != null &&
                          !protectedFieldsDisabled && (
                            <Button
                              title="Vider l'adresse"
                              aria-label="Vider l'adresse"
                              type="button"
                              iconId="fr-icon-close-line"
                              priority="tertiary no outline"
                              className="fr-border-top fr-border-bottom"
                              onClick={() => {
                                field.setValue(null)
                                setInputValue('')
                              }}
                            />
                          )
                        }
                        isConnected={false}
                        isPending={protectedFieldsDisabled}
                        nativeLabelProps={getLabelProps()}
                        nativeInputProps={{
                          ...getInputProps(),
                        }}
                        label={
                          <>
                            Adresse <RedAsterisk />
                          </>
                        }
                      />
                      <Options
                        className="fr-mt-n4v"
                        {...optionsProps}
                        {...AdresseBanOptions}
                      />
                    </>
                  )}
                </field.ComboBox>
              )}
            </form.AppField>

            <form.AppField name="lieuItinerant">
              {(field) => (
                <field.Checkbox
                  className="fr-mt-8v fr-mb-6v"
                  isPending={isPending}
                  isTiled={false}
                  options={[
                    {
                      label: "Lieu d'activité itinérant (exemple : bus)",
                      value: true,
                    },
                  ]}
                />
              )}
            </form.AppField>
          </>
        ) : (
          siretSearch && (
            <div className="fr-mb-4v">
              <span className="fr-text-mention--grey">Adresse</span>
              <div className="fr-text--medium">
                {siretSearch.adresse}, {siretSearch.codePostal}{' '}
                {siretSearch.commune}
              </div>
            </div>
          )
        )}

        <form.AppField name="complementAdresse">
          {(field) => (
            <field.Input isPending={isPending} label="Complément d’adresse" />
          )}
        </form.AppField>

        <form.AppField name="typologies">
          {(field) => (
            <>
              <field.MultiSelect
                isPending={isPending}
                label={
                  <>
                    Typologies de la structure <RedAsterisk />
                  </>
                }
                options={optionsWithEmptyValue(typologieStructureOptions)}
              />
              <field.SelectedItems
                itemToString={(item: string) =>
                  typologieStructureOptions.find((o) => o.value === item)
                    ?.label ?? item
                }
                itemToKey={(item: string) => item}
              />
            </>
          )}
        </form.AppField>
      </div>
    )
  },
})
