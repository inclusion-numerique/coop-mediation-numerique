'use client'

import { typologieStructureOptions } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'
import { libelleDeTypologie } from '@/features/lieux-activite/ui/labels/typologie.labels'
import {
  AdresseBanComboBox,
  AdresseBanOptions,
  PropositionsDAdresse,
} from '@/libraries/ban/composants'
import { withForm } from '@/libraries/formulaire/hooks'
import { RedAsterisk, RequiredFieldsDisclaimer } from '@/libraries/ui/form'
import { ChampDeRecherche } from '../../components/ChampDeRecherche'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'

const proprietes: { isPending: boolean; className?: string } = {
  isPending: false,
}

export const InformationsGeneralesFields = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending, className }) => (
    <div className={className}>
      <RequiredFieldsDisclaimer className="fr-mb-4v" />

      <form.AppField name="nom">
        {(field) => (
          <field.Input
            isPending={isPending}
            label={
              <>
                Nom du lieu d’activité <RedAsterisk />
              </>
            }
          />
        )}
      </form.AppField>

      <form.AppField name="adresseBan">
        {(field) => (
          <field.ComboBox isPending={isPending} {...AdresseBanComboBox}>
            {(rendu) => (
              <ChampDeRecherche
                rendu={rendu}
                options={AdresseBanOptions}
                propositions={PropositionsDAdresse}
                desactive={isPending}
                effacable={field.state.value != null && !isPending}
                titreDuVidage="Vider l’adresse"
                onVider={() => field.setValue(null)}
                saisie={{ placeholder: 'Rechercher l’adresse' }}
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
                label: 'Lieu d’activité itinérant (exemple : bus)',
                value: true,
              },
            ]}
          />
        )}
      </form.AppField>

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
              options={typologieStructureOptions}
              libelleDuBouton="Voir la liste des typologies"
            />
            <field.SelectedItems
              itemToString={libelleDeTypologie}
              itemToKey={(item: string) => item}
            />
          </>
        )}
      </form.AppField>
    </div>
  ),
})
