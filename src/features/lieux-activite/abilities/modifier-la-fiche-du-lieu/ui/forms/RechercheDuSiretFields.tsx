'use client'

import { useSelector } from '@tanstack/react-form'
import { useState } from 'react'
import { ChampDeRecherche } from '@/features/lieux-activite/ui/components/ChampDeRecherche'
import {
  adresseNonVerifiableMessage,
  SANS_SIRET_A_LA_MAIN,
} from '@/features/lieux-activite/ui/labels/adresse-non-verifiable.labels'
import {
  geocoderPrecisement,
  SERVICE_ADRESSE_INDISPONIBLE,
  siIndisponible,
} from '@/libraries/ban'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk } from '@/libraries/ui/form'
import type { EtablissementTrouve } from '../../action/rechercher-un-etablissement.key'
import { informationsGeneralesFormOptions } from './informations-generales.form-data'
import { SansSiretField } from './SansSiretField'
import { SiretSearchComboBox, SiretSearchOptions } from './SiretSearchComboBox'

const adresseDeLEtablissement = async (item: EtablissementTrouve) => {
  const adresseBan = await geocoderPrecisement(item).catch(
    siIndisponible('indisponible' as const),
  )
  if (adresseBan === 'indisponible') {
    return { erreur: SERVICE_ADRESSE_INDISPONIBLE, adresseBan: null }
  }
  return adresseBan
    ? { erreur: null, adresseBan }
    : {
        erreur: adresseNonVerifiableMessage(item, SANS_SIRET_A_LA_MAIN),
        adresseBan: null,
      }
}

const libelleDuSiret = (noSiret: boolean) => (
  <>
    Nom ou SIRET du lieu d’activité
    {!noSiret && (
      <>
        {' '}
        <RedAsterisk />
      </>
    )}
  </>
)

const proprietes: {
  isPending: boolean
  hasActiveEmployees?: boolean | undefined
} = {
  isPending: false,
}

export const RechercheDuSiretFields = withForm({
  ...informationsGeneralesFormOptions,
  props: proprietes,
  render: ({ form, isPending, hasActiveEmployees }) => {
    const noSiret = useSelector(
      form.store,
      (state) => state.values.noSiret === true,
    )
    const [siretSearchError, setSiretSearchError] = useState<string | null>(
      null,
    )

    const protectedFieldsDisabled = hasActiveEmployees || isPending

    return (
      <>
        <form.AppField name="siretSearch">
          {(field) => (
            <field.ComboBox
              isPending={isPending}
              onSelect={async (item) => {
                setSiretSearchError(null)
                form.setFieldValue('adresseBan', null)
                const localisation = await adresseDeLEtablissement(item)
                if (localisation.erreur !== null) {
                  form.setFieldValue('siretSearch', null)
                  setSiretSearchError(localisation.erreur)
                  return
                }
                form.setFieldValue('nom', item.nom)
                form.setFieldValue('adresseBan', localisation.adresseBan)
              }}
              {...SiretSearchComboBox}
            >
              {(rendu) => (
                <ChampDeRecherche
                  rendu={rendu}
                  options={SiretSearchOptions}
                  compact
                  desactive={protectedFieldsDisabled || noSiret}
                  effacable={
                    field.state.value != null &&
                    !protectedFieldsDisabled &&
                    !noSiret
                  }
                  titreDuVidage="Vider la recherche"
                  onVider={() => field.setValue(null)}
                  saisie={{
                    style: noSiret
                      ? { backgroundColor: 'var(--background-disabled-grey)' }
                      : undefined,
                  }}
                  label={libelleDuSiret(noSiret)}
                />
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
          <SansSiretField form={form} isPending={isPending} />
        )}
      </>
    )
  },
})
