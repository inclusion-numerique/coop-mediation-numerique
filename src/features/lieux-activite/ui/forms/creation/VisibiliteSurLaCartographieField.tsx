'use client'

import ToggleSwitch from '@codegouvfr/react-dsfr/ToggleSwitch'
import { useSelector } from '@tanstack/react-form'
import { withForm } from '@/libraries/formulaire/hooks'
import { creerLieuActiviteFormOptions } from '../creer-lieu-activite.form-options'

const proprietes: { isPending: boolean } = { isPending: false }

export const VisibiliteSurLaCartographieField = withForm({
  ...creerLieuActiviteFormOptions,
  props: proprietes,
  render: ({ form, isPending }) => {
    const visiblePourCartographieNationale = useSelector(
      form.store,
      (state) => state.values.visiblePourCartographieNationale,
    )

    return (
      <div className="fr-px-4w fr-py-4w">
        <ToggleSwitch
          inputTitle="Visibilité du lieu sur la cartographie"
          className="fr-m-0"
          disabled={isPending}
          showCheckedHint={false}
          checked={visiblePourCartographieNationale}
          label={
            <span className="fr-text--medium">
              Rendre mon lieu d’activité visible sur la cartographie
            </span>
          }
          labelPosition="left"
          onChange={(checked) =>
            form.setFieldValue('visiblePourCartographieNationale', checked)
          }
        />
      </div>
    )
  },
})
