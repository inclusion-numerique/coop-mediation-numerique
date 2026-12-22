'use client'

import { useAppForm, useHydrated } from '@/libraries/formulaire/hooks'
import {
  LieuAFusionnerComboBox,
  type LieuChoisi,
} from '../forms/LieuAFusionnerComboBox'
import { ChampDeRechercheDUnLieu } from './ChampDeRechercheDUnLieu'

const RechercheDUnLieu = ({
  excludeStructureIds = [],
  defaultStructure,
  onSelect,
}: {
  excludeStructureIds?: string[]
  defaultStructure?: LieuChoisi | undefined
  onSelect: (lieu: LieuChoisi) => void
}) => {
  const valeursInitiales: { lieu: LieuChoisi | null } = {
    lieu: defaultStructure ?? null,
  }

  const form = useAppForm({ defaultValues: valeursInitiales })

  const isPending = !useHydrated()

  return (
    <form.AppForm>
      <form.AppField name="lieu">
        {(field) => (
          <field.ComboBox
            isPending={isPending}
            onSelect={onSelect}
            {...LieuAFusionnerComboBox(excludeStructureIds)}
          >
            {(rendu) => (
              <ChampDeRechercheDUnLieu {...rendu} isPending={isPending} />
            )}
          </field.ComboBox>
        )}
      </form.AppField>
    </form.AppForm>
  )
}

export default RechercheDUnLieu
