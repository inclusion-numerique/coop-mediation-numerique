'use client'

import { useStore } from '@tanstack/react-form'
import type { ParserMap } from 'nuqs'
import { type RefObject, useRef } from 'react'
import {
  type ComboBoxProps,
  Input,
} from '@/libraries/formulaire/fields-components'
import { useAppForm, useHydrated } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { Options } from '@/libraries/ui/primitives'
import type { FiltreQuelconque } from '../definition'
import {
  comboBoxDeRecherche,
  messageDeLaRecherche,
  OptionsDeRecherche,
  type Rechercher,
  type SuiviDeLaRecherche,
} from './combo-box-de-recherche'
import { FilterSelection } from './FilterSelection'
import { suggestionsNonAffichees } from './non-affichees'
import { useChampDeFiltre } from './registre-de-filtres'
import { useFiltre } from './use-filtre'

type Troncature = {
  readonly total: number
  readonly message: (nonAffichees: {
    nombre: number
    enRecherche: boolean
  }) => string
}

const troncatureDe =
  ({
    troncature,
    suggestions,
    choisies,
  }: {
    troncature: Troncature | undefined
    suggestions: readonly SelectOption[]
    choisies: readonly SelectOption[]
  }) =>
  (saisie: string, trouveesEnPlus: number): string | undefined => {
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

type RenduDuComboBox = Parameters<
  ComboBoxProps<SelectOption, SuiviDeLaRecherche>['children']
>[0]

const champDeRecherche = ({
  rendu: {
    getLabelProps,
    getInputProps,
    getToggleButtonProps: _,
    payload,
    ...optionsProps
  },
  precision,
  champRef,
  enAttente,
  libelle,
  placeholder,
  longueurMinimale,
}: {
  rendu: RenduDuComboBox
  precision: string | undefined
  champRef: RefObject<HTMLDivElement | null>
  enAttente: boolean
  libelle: string
  placeholder: string
  longueurMinimale: number
}) => (
  <>
    <div ref={champRef}>
      <Input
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

const selectionAffichee = (
  choisies: SelectOption[],
  selection: { singular: string; plural: string },
  garder: (restantes: SelectOption[]) => void,
) => (
  <FilterSelection
    options={[...choisies]}
    onRemoveFilter={({ value }) =>
      garder(choisies.filter((option) => option.value !== value))
    }
    label={selection}
  />
)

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

  const messageDeTroncature = troncatureDe({
    troncature,
    suggestions,
    choisies,
  })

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
              {(rendu) =>
                champDeRecherche({
                  rendu,
                  precision:
                    rendu.items.length > 0
                      ? messageDeTroncature(
                          rendu.inputValue,
                          rendu.payload.nonAffichees ?? 0,
                        )
                      : undefined,
                  champRef,
                  enAttente,
                  libelle,
                  placeholder,
                  longueurMinimale,
                })
              }
            </field.ComboBox>
          )}
        </form.AppField>
      </form.AppForm>
      {choisies.length > 0 &&
        selectionAffichee(choisies, selection, (restantes) =>
          form.setFieldValue('choix', restantes),
        )}
    </>
  )
}
