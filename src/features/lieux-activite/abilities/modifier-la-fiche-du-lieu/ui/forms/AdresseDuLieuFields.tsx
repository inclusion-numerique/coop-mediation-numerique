'use client'

import { useSelector } from '@tanstack/react-form'
import { ChampDeRecherche } from '@/features/lieux-activite/ui/components/ChampDeRecherche'
import {
  AdresseBanComboBox,
  AdresseBanOptions,
  PropositionsDAdresse,
} from '@/libraries/ban/composants'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'

const proprietes: { isPending: boolean; protectedFieldsDisabled: boolean } = {
  isPending: false,
  protectedFieldsDisabled: false,
}

export const AdresseDuLieuFields = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending, protectedFieldsDisabled }) => {
    const noSiret = useSelector(
      form.store,
      (state) => state.values.noSiret === true,
    )
    const siretSearch = useSelector(
      form.store,
      (state) => state.values.siretSearch,
    )

    return (
      <>
        {noSiret ? (
          <>
            <form.AppField name="adresseBan">
              {(field) => (
                <field.ComboBox
                  isPending={protectedFieldsDisabled}
                  {...AdresseBanComboBox}
                >
                  {(rendu) => (
                    <ChampDeRecherche
                      rendu={rendu}
                      options={AdresseBanOptions}
                      propositions={PropositionsDAdresse}
                      compact
                      desactive={protectedFieldsDisabled}
                      effacable={
                        field.state.value != null && !protectedFieldsDisabled
                      }
                      titreDuVidage="Vider l'adresse"
                      onVider={() => field.setValue(null)}
                      label={
                        <>
                          Adresse <RedAsterisk />
                        </>
                      }
                    />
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
              <p className="fr-text-mention--grey fr-mb-0">Adresse</p>
              <p className="fr-text--medium fr-mb-0">
                {siretSearch.adresse}, {siretSearch.codePostal}{' '}
                {siretSearch.commune}
              </p>
            </div>
          )
        )}
      </>
    )
  },
})
