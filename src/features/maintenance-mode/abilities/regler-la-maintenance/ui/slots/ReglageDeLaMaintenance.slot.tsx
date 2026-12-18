'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import Input from '@codegouvfr/react-dsfr/Input'
import ToggleSwitch from '@codegouvfr/react-dsfr/ToggleSwitch'
import { useState } from 'react'
import {
  type EtatDeMaintenance,
  MESSAGE_DE_MAINTENANCE_PAR_DEFAUT,
  type PeriodeDeMaintenance,
} from '@/features/maintenance-mode/domain'
import { useReglageDeLaMaintenance } from '../hooks/use-reglage-de-la-maintenance'

const formatDeDate = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
})

const EXPLICATION = (
  <p className="fr-text--sm fr-mb-0">
    Lorsque le mode maintenance est activé, les médiateurs et coordinateurs ne
    peuvent plus modifier leurs données (la consultation reste possible). Les
    administrateurs et le support conservent leur accès. Chaque maintenance est
    enregistrée dans l’historique ci-dessous.
  </p>
)

export const ReglageDeLaMaintenance = ({
  etat,
  historique,
}: {
  etat: EtatDeMaintenance
  historique: readonly PeriodeDeMaintenance[]
}) => {
  const [message, setMessage] = useState<string>(
    etat._tag === 'Active' ? (etat.message ?? '') : '',
  )
  const active = etat._tag === 'Active'

  const { enCours, regler } = useReglageDeLaMaintenance(message)

  return (
    <div className="fr-flex fr-direction-column fr-flex-gap-4v">
      {EXPLICATION}
      <Input
        textArea
        label="Message affiché aux utilisateurs"
        hintText="Laissez vide pour utiliser le message par défaut."
        nativeTextAreaProps={{
          value: message,
          onChange: (event) => setMessage(event.target.value),
          rows: 3,
          placeholder: MESSAGE_DE_MAINTENANCE_PAR_DEFAUT,
          disabled: enCours,
        }}
      />
      <div className="fr-flex fr-flex-gap-4v fr-align-items-center">
        <ToggleSwitch
          label={
            active ? 'Mode maintenance activé' : 'Mode maintenance désactivé'
          }
          checked={active}
          showCheckedHint={false}
          disabled={enCours}
          onChange={regler}
        />
        {active && (
          <Button
            type="button"
            priority="secondary"
            size="small"
            disabled={enCours}
            onClick={() => regler(true)}
          >
            Mettre à jour le message
          </Button>
        )}
      </div>
      {historique.length > 0 && (
        <div>
          <h3 className="fr-h6 fr-mb-1v">Historique des maintenances</h3>
          <ul className="fr-text--sm fr-mb-0">
            {historique.map(
              ({ id, debut, fin, message: messageDeLaPeriode }) => (
                <li key={id}>
                  {formatDeDate.format(debut)}
                  {' → '}
                  {fin == null ? 'EN COURS' : formatDeDate.format(fin)}
                  {messageDeLaPeriode == null ? '' : ` : ${messageDeLaPeriode}`}
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
