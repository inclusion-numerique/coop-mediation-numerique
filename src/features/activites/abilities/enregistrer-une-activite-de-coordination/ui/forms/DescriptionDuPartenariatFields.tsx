import type { CraPartenariatData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-partenariat.validation'
import { ChoixMultiplesAvecAutreFields } from '@/features/activites/ui/forms/saisie/ChoixMultiplesAvecAutreFields'
import {
  ECHELON_TERRITORIAL_OPTIONS,
  NATURE_OPTIONS,
} from '@/features/activites/ui/labels/libelles/partenariat.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { EchelonTerritorialField } from './EchelonTerritorialField'
import { NomDeLActiviteField } from './NomDeLActiviteField'

const valeursDuGroupe: Pick<
  DefaultValues<CraPartenariatData>,
  'nom' | 'naturePartenariat' | 'naturePartenariatAutre' | 'echelonTerritorial'
> = {}

export const DescriptionDuPartenariatFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <>
      <NomDeLActiviteField
        form={group}
        fields={{ nom: 'nom' }}
        isPending={isPending}
        libelle="Nom du partenariat"
        placeholder="Renseignez le nom du partenariat"
      />
      <ChoixMultiplesAvecAutreFields
        form={group}
        fields={{
          choix: 'naturePartenariat',
          autre: 'naturePartenariatAutre',
        }}
        isPending={isPending}
        options={NATURE_OPTIONS}
        libelle="Nature du partenariat"
        placeholder="Sélectionnez la ou les natures du partenariat"
        libelleDuBouton="Voir la liste des natures de partenariat"
      />
      <EchelonTerritorialField
        form={group}
        fields={{ echelonTerritorial: 'echelonTerritorial' }}
        isPending={isPending}
        libelle="Échelon territorial du partenariat"
        options={ECHELON_TERRITORIAL_OPTIONS}
      />
    </>
  ),
})
