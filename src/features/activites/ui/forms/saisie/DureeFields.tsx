import type { CraData } from '@/features/activites/ui/forms/cra.validation'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import type { SelectOption } from '@/libraries/ui'
import { RedAsterisk } from '@/libraries/ui/form'

const valeursDuGroupe: Pick<DefaultValues<CraData>, 'duree'> = {}

const CHAMP_HAUT = { nativeInputOrTextArea: 'fr-input--tall' }

const uniteDeDuree = (unite: string, marge: string) => (
  <p className={`${marge} fr-mb-0`} style={{ lineHeight: '56px' }}>
    {unite}
  </p>
)

const valeurParDefaut = (zeroParDefaut: boolean) =>
  zeroParDefaut ? { defaultValue: 0 } : {}

export const DureeFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as {
    isPending: boolean
    dureeOptions: SelectOption[]
    libelle: string
    zeroParDefaut: boolean
  },
  render: ({ group, isPending, dureeOptions, libelle, zeroParDefaut }) => (
    <group.AppField name="duree.duree">
      {(field) => (
        <div className="fr-flex-basis-0 fr-flex-grow-1 fr-mb-8v">
          <field.Select
            isPending={isPending}
            options={dureeOptions}
            className="fr-input--tall"
            placeholder="Sélectionnez une durée"
            label={
              <>
                {libelle} <RedAsterisk />
              </>
            }
          />
          {field.state.value === 'personnaliser' && (
            <div className="fr-flex fr-flex-gap-4v">
              <group.AppField
                name="duree.dureePersonnaliseeHeures"
                {...valeurParDefaut(zeroParDefaut)}
              >
                {(field) => (
                  <div className="fr-flex-basis-0 fr-flex-grow-1">
                    <field.Input
                      isPending={isPending}
                      addinEnd={uniteDeDuree('h', 'fr-mr-4v')}
                      classes={CHAMP_HAUT}
                      nativeInputProps={{
                        type: 'number',
                        min: 0,
                        max: 23,
                        step: 1,
                      }}
                      label="Nombre d’heures"
                      hideLabel
                    />
                  </div>
                )}
              </group.AppField>
              <group.AppField
                name="duree.dureePersonnaliseeMinutes"
                {...valeurParDefaut(zeroParDefaut)}
              >
                {(field) => (
                  <div className="fr-flex-basis-0 fr-flex-grow-1">
                    <field.Input
                      isPending={isPending}
                      addinEnd={uniteDeDuree('min', 'fr-mr-2v')}
                      classes={CHAMP_HAUT}
                      nativeInputProps={{
                        type: 'number',
                        min: 0,
                        max: 59,
                        step: 1,
                      }}
                      label="Nombre de minutes"
                      hideLabel
                    />
                  </div>
                )}
              </group.AppField>
            </div>
          )}
        </div>
      )}
    </group.AppField>
  ),
})
