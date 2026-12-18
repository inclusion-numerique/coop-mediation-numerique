'use client'

import { useStore } from '@tanstack/react-form'
import type { ParserMap } from 'nuqs'
import { useRef } from 'react'
import { useAppForm, useHydrated } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { Options } from '@/libraries/ui/primitives'
import type { FiltreQuelconque } from '../definition'
import {
  comboBoxDeRecherche,
  messageDeLaRecherche,
  OptionsDeRecherche,
  type Rechercher,
} from './combo-box-de-recherche'
import { useChampDeFiltre } from './conteneur-de-filtres'
import { FilterSelection } from './FilterSelection'
import { suggestionsNonAffichees } from './non-affichees'
import { useFiltre } from './use-filtre'

type Troncature = {
  readonly total: number
  readonly message: (nonAffichees: {
    nombre: number
    enRecherche: boolean
  }) => string
}

export const RechercheEnLigne = ({
  filtre,
  libelle,
  placeholder,
  selection,
  rechercher,
  choisies: choisiesAuDepart,
  suggestions = [],
  troncature,
  longueurMinimale = 3,
}: {
  filtre: FiltreQuelconque & { readonly cle: string }
  libelle: string
  placeholder: string
  selection: { singular: string; plural: string }
  rechercher: Rechercher
  choisies: readonly SelectOption[]
  suggestions?: readonly SelectOption[]
  troncature?: Troncature
  longueurMinimale?: number
}) => {
  const [, ecrire] = useFiltre<ParserMap>(filtre.parametres)
  const champRef = useRef<HTMLDivElement>(null)
  const enAttente = !useHydrated()
  const form = useAppForm({
    defaultValues: { choix: [...choisiesAuDepart] },
  })
  const choisies = useStore(form.store, (etat) => etat.values.choix)

  const enUrl = (options: readonly SelectOption[]) => ({
    [filtre.cle]: options.map(({ value }) => value),
  })

  useChampDeFiltre({
    valider: () => ecrire(enUrl(choisies)),
    effacer: () => ecrire(enUrl([])),
  })

  const messageDeTroncature = (
    saisie: string,
    trouveesEnPlus: number,
  ): string | undefined => {
    if (troncature === undefined) {
      return undefined
    }
    const enRecherche = saisie.trim() !== ''
    const nombre = enRecherche
      ? trouveesEnPlus
      : suggestionsNonAffichees({
          total: troncature.total,
          suggestions,
          choisies,
        })
    return nombre > 0 ? troncature.message({ nombre, enRecherche }) : undefined
  }

  return (
    <>
      <form.AppForm>
        <form.AppField name="choix">
          {(field) => (
            <field.ComboBox
              isPending={enAttente}
              defaultItems={[...suggestions]}
              {...comboBoxDeRecherche(
                rechercher,
                () => choisies,
                longueurMinimale,
                suggestions,
              )}
            >
              {({
                getLabelProps,
                getInputProps,
                getToggleButtonProps: _,
                payload,
                ...optionsProps
              }) => {
                const precision =
                  optionsProps.items.length > 0
                    ? messageDeTroncature(
                        optionsProps.inputValue,
                        payload.nonAffichees ?? 0,
                      )
                    : undefined
                return (
                  <>
                    <div ref={champRef}>
                      <field.Input
                        isConnected={false}
                        isPending={enAttente}
                        nativeLabelProps={getLabelProps()}
                        nativeInputProps={{ ...getInputProps(), placeholder }}
                        label={libelle}
                      />
                    </div>
                    <Options
                      {...optionsProps}
                      {...OptionsDeRecherche}
                      showEmpty={payload.etat !== undefined}
                      precision={precision}
                      footer={
                        precision === undefined ? null : (
                          <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
                            {precision}
                          </p>
                        )
                      }
                      anchorRef={champRef}
                      className="fr-index-2000"
                    >
                      {payload.etat === undefined ? null : (
                        <p className="fr-text-mention--grey fr-mb-0">
                          {messageDeLaRecherche(payload.etat, longueurMinimale)}
                        </p>
                      )}
                    </Options>
                  </>
                )
              }}
            </field.ComboBox>
          )}
        </form.AppField>
      </form.AppForm>
      {choisies.length > 0 && (
        <FilterSelection
          options={[...choisies]}
          onRemoveFilter={({ value }) =>
            form.setFieldValue(
              'choix',
              choisies.filter((option) => option.value !== value),
            )
          }
          label={selection}
        />
      )}
    </>
  )
}
