import type { CommuneDuCra } from '@/features/activites/ui/forms/commune-du-cra.validation'
import type { CraData } from '@/features/activites/ui/forms/cra.validation'
import { typeLieuOptionsWithExtras } from '@/features/activites/ui/labels/libelles/type-lieu.labels'
import {
  type LieuDuCra,
  lieuLePlusUtilise,
} from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { RedAsterisk } from '@/libraries/ui/form'
import { CommuneDuLieuField } from './CommuneDuLieuField'
import { DateDeLActiviteField } from './DateDeLActiviteField'
import { DureeFields } from './DureeFields'
import { LieuDActiviteField } from './LieuDActiviteField'

const valeursDuGroupe: Pick<
  DefaultValues<CraData>,
  'date' | 'duree' | 'typeLieu' | 'structure' | 'lieuCommuneData'
> = {}

const shouldResetLieuCommuneData = (value?: string) =>
  value != null && ['LieuActivite', 'ADistance'].includes(value)

const shouldResetStructure = (value?: string) =>
  value != null && ['Autre', 'Domicile', 'ADistance'].includes(value)

const GRILLE_DES_LIEUX = {
  content: 'fr-display-grid fr-grid--2x1 fr-grid-md--4x1 fr-grid-gap-2v',
}

const LEGENDE_DU_LIEU = (
  <>
    Lieu de l’accompagnement <RedAsterisk />
  </>
)

export const RendezVousFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    dureeOptions: SelectOption[]
    lieuxProposes: readonly LieuDuCra[]
    onSelectLieuCommuneData?: (item: CommuneDuCra) => void
    onSelectTypeLieuDomicile?: () => void
  },
  render: ({
    group,
    isPending,
    dureeOptions,
    lieuxProposes,
    onSelectLieuCommuneData,
    onSelectTypeLieuDomicile,
  }) => {
    const resetDetailsFields = ({ value }: { value?: string | undefined }) => {
      if (shouldResetLieuCommuneData(value)) {
        group.setFieldValue('lieuCommuneData', null)
      }
      if (shouldResetStructure(value)) {
        group.setFieldValue('structure', lieuLePlusUtilise(lieuxProposes))
      }
      if (value === 'Domicile') {
        onSelectTypeLieuDomicile?.()
      }
    }

    return (
      <>
        <div className="fr-flex fr-direction-column fr-direction-md-row fr-flex-gap-0 fr-flex-gap-md-4v">
          <DateDeLActiviteField
            form={group}
            fields={{ date: 'date' }}
            isPending={isPending}
            libelle="Date de l’accompagnement"
          />
          <DureeFields
            form={group}
            fields={{ duree: 'duree' }}
            isPending={isPending}
            dureeOptions={dureeOptions}
            libelle="Durée"
            zeroParDefaut={false}
          />
        </div>
        <group.AppField
          name="typeLieu"
          listeners={{ onChange: resetDetailsFields }}
        >
          {(field) => (
            <>
              <field.RadioButtons
                className="fr-flex-basis-0 fr-flex-grow-1"
                classes={GRILLE_DES_LIEUX}
                isPending={isPending}
                options={typeLieuOptionsWithExtras}
                orientation="horizontal"
                legend={LEGENDE_DU_LIEU}
              />
              {field.state.value === 'LieuActivite' && (
                <LieuDActiviteField
                  form={group}
                  fields={{ structure: 'structure' }}
                  isPending={isPending}
                  lieuxProposes={lieuxProposes}
                />
              )}
              {(field.state.value === 'Autre' ||
                field.state.value === 'Domicile') && (
                <CommuneDuLieuField
                  form={group}
                  fields={{ lieuCommuneData: 'lieuCommuneData' }}
                  isPending={isPending}
                  onSelectLieuCommuneData={onSelectLieuCommuneData}
                />
              )}
            </>
          )}
        </group.AppField>
      </>
    )
  },
})
