import Button from '@codegouvfr/react-dsfr/Button'
import type { ComboBoxProps } from '@/libraries/formulaire/fields-components'
import { Input } from '@/libraries/formulaire/fields-components'
import { pluriel } from '@/libraries/pluriel'
import { Options } from '@/libraries/ui/primitives'
import {
  LieuAFusionnerOptions,
  type LieuChoisi,
  type RechercheDeFusion,
  rechercheMinimum,
} from '../forms/LieuAFusionnerComboBox'

type RenduDuComboBox = Parameters<
  ComboBoxProps<LieuChoisi, RechercheDeFusion>['children']
>[0]

const etatDeLaRecherche = (
  {
    recherche = '',
    enCours = false,
    nonAffiches = 0,
  }: Partial<RechercheDeFusion>,
  nombreDeResultats: number,
) => {
  const rechercheFaite = !enCours && recherche.trim().length >= rechercheMinimum

  return {
    sansResultat: rechercheFaite && nombreDeResultats === 0,
    tronquee: rechercheFaite && nombreDeResultats > 0 && nonAffiches > 0,
    nonAffiches,
  }
}

const structuresNonAffichees = (nonAffiches: number) => (
  <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
    Précisez votre recherche&nbsp;: {nonAffiches}{' '}
    {pluriel(
      nonAffiches,
      'structure n’est pas affichée',
      'structures ne sont pas affichées',
    )}
  </p>
)

export const ChampDeRechercheDUnLieu = ({
  isPending,
  getLabelProps,
  getInputProps,
  getToggleButtonProps,
  payload,
  ...optionsProps
}: RenduDuComboBox & { isPending: boolean }) => {
  const { sansResultat, tronquee, nonAffiches } = etatDeLaRecherche(
    payload,
    optionsProps.items.length,
  )

  return (
    <>
      <Input
        addonEnd={
          <Button
            title="Rechercher"
            aria-label="Rechercher"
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
          placeholder: 'Rechercher une structure...',
        }}
        label="Structure"
        hideLabel
      />
      <Options
        {...optionsProps}
        {...LieuAFusionnerOptions}
        showEmpty={sansResultat}
        footer={tronquee ? structuresNonAffichees(nonAffiches) : null}
      >
        {sansResultat ? (
          <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
            Aucun lieu ne correspond à votre recherche.
          </p>
        ) : null}
      </Options>
    </>
  )
}
