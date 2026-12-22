import Button from '@codegouvfr/react-dsfr/Button'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import type { ComboBoxProps } from '@/libraries/formulaire/fields-components'
import { Input } from '@/libraries/formulaire/fields-components'
import { Options, type OptionsData } from '@/libraries/ui/primitives'

type RenduDuComboBox<TItem, TPayload extends object> = Parameters<
  ComboBoxProps<TItem, TPayload>['children']
>[0]

type RenduDesPropositions<TItem, TPayload extends object> = (
  proprietes: ComponentProps<typeof Options<TItem>> &
    Pick<RenduDuComboBox<TItem, TPayload>, 'payload' | 'inputValue'>,
) => ReactNode

const LARGEUR_DU_BOUTON_COMPACT = 48

const BOUTON_COMPACT: CSSProperties = {
  width: LARGEUR_DU_BOUTON_COMPACT,
  maxWidth: LARGEUR_DU_BOUTON_COMPACT,
  minWidth: LARGEUR_DU_BOUTON_COMPACT,
}

export const ChampDeRecherche = <TItem, TPayload extends object>({
  rendu: {
    getLabelProps,
    getInputProps,
    getToggleButtonProps,
    setInputValue,
    ...optionsProps
  },
  options,
  label,
  desactive,
  effacable,
  titreDuVidage,
  onVider,
  compact = false,
  saisie = {},
  propositions: Propositions = Options,
}: {
  rendu: RenduDuComboBox<TItem, TPayload>
  options: OptionsData<TItem>
  label: ReactNode
  desactive: boolean
  effacable: boolean
  titreDuVidage: string
  onVider: () => void
  compact?: boolean
  propositions?: RenduDesPropositions<TItem, TPayload>
  saisie?: { placeholder?: string; style?: CSSProperties | undefined }
}) => (
  <>
    <Input
      addonEnd={
        <Button
          title="Rechercher"
          aria-label="Rechercher"
          className={compact ? 'fr-border-left-0 fr-pl-3v' : 'fr-border-left-0'}
          {...(compact ? { style: BOUTON_COMPACT } : {})}
          iconId="fr-icon-search-line"
          disabled={desactive}
          {...getToggleButtonProps({ type: 'button' })}
        />
      }
      addinEnd={
        effacable && (
          <Button
            title={titreDuVidage}
            aria-label={titreDuVidage}
            type="button"
            iconId="fr-icon-close-line"
            priority="tertiary no outline"
            onClick={() => {
              onVider()
              setInputValue('')
            }}
          />
        )
      }
      isConnected={false}
      isPending={desactive}
      nativeLabelProps={getLabelProps()}
      nativeInputProps={{ ...getInputProps(), ...saisie }}
      label={label}
    />
    <Propositions
      {...(compact ? { className: 'fr-mt-n4v' } : {})}
      {...optionsProps}
      {...options}
    />
  </>
)
