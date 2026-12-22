import type { CraEvenementData } from '@/features/activites/abilities/enregistrer-une-activite-de-coordination/ui/forms/cra-evenement.validation'
import { ChoixAvecAutreFields } from '@/features/activites/ui/forms/saisie/ChoixAvecAutreFields'
import { ChoixMultiplesAvecAutreFields } from '@/features/activites/ui/forms/saisie/ChoixMultiplesAvecAutreFields'
import {
  ECHELON_TERRITORIAL_OPTIONS,
  ORGANISATEURS_OPTIONS,
  TYPE_EVENEMENT_OPTIONS,
} from '@/features/activites/ui/labels/libelles/evenement.labels'
import type { DefaultValues } from '@/libraries/formulaire'
import { withFieldGroup } from '@/libraries/formulaire/hooks'
import { EchelonTerritorialField } from './EchelonTerritorialField'
import { NomDeLActiviteField } from './NomDeLActiviteField'

const valeursDuGroupe: Pick<
  DefaultValues<CraEvenementData>,
  | 'nom'
  | 'typeEvenement'
  | 'typeEvenementAutre'
  | 'organisateurs'
  | 'organisateurAutre'
  | 'echelonTerritorial'
> = {}

export const DescriptionDeLEvenementFields = withFieldGroup({
  defaultValues: valeursDuGroupe,
  props: {} as { isPending: boolean },
  render: ({ group, isPending }) => (
    <>
      <NomDeLActiviteField
        form={group}
        fields={{ nom: 'nom' }}
        isPending={isPending}
        libelle="Nom de l’évènement"
        placeholder="Renseignez le nom de l’évènement"
      />
      <ChoixAvecAutreFields
        form={group}
        fields={{ choix: 'typeEvenement', autre: 'typeEvenementAutre' }}
        isPending={isPending}
        options={TYPE_EVENEMENT_OPTIONS}
        libelle="Type d’évènement"
        placeholder="Choisir un type"
      />
      <ChoixMultiplesAvecAutreFields
        form={group}
        fields={{ choix: 'organisateurs', autre: 'organisateurAutre' }}
        isPending={isPending}
        options={ORGANISATEURS_OPTIONS}
        libelle="Organisé par"
        placeholder="Sélectionnez le ou les organisateur(s)"
        libelleDuBouton="Voir la liste des organisateurs"
      />
      <EchelonTerritorialField
        form={group}
        fields={{ echelonTerritorial: 'echelonTerritorial' }}
        isPending={isPending}
        libelle="Échelon territorial de l’évènement"
        options={ECHELON_TERRITORIAL_OPTIONS}
      />
    </>
  ),
})
