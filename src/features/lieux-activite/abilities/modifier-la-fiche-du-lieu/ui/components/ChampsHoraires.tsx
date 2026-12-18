'use client'

import ToggleSwitch from '@codegouvfr/react-dsfr/ToggleSwitch'
import {
  OSM_DAYS_OF_WEEK,
  type OsmDaysOfWeek,
} from '@gouvfr-anct/timetable-to-osm-opening-hours'
import { useSelector } from '@tanstack/react-form'
import classNames from 'classnames'
import {
  daysTexts,
  type Period,
  periodsTexts,
} from '@/features/lieux-activite/ui/labels/horaires-d-ouverture.labels'
import { withForm } from '@/libraries/formulaire/hooks'
import { informationsPratiquesFormOptions } from '../forms/informations-pratiques.form-data'

const jours: readonly OsmDaysOfWeek[] = [...OSM_DAYS_OF_WEEK]

const periodes: Period[] = ['am', 'pm']

const proprietesDeLaDemiJournee: {
  isPending: boolean
  day: OsmDaysOfWeek
  period: Period
} = {
  isPending: false,
  day: 'Mo',
  period: 'am',
}

const proprietesDeLaGrille: { isPending: boolean } = { isPending: false }

const proprietesDeLHeure: {
  isPending: boolean
  day: OsmDaysOfWeek
  period: Period
  borne: 'startTime' | 'endTime'
  intitule: string
  libelle: string
  className?: string
} = {
  isPending: false,
  day: 'Mo',
  period: 'am',
  borne: 'startTime',
  intitule: '',
  libelle: '',
}

const HeureDeLaDemiJournee = withForm({
  ...informationsPratiquesFormOptions,
  props: proprietesDeLHeure,
  render: ({
    form,
    isPending,
    day,
    period,
    borne,
    intitule,
    libelle,
    className,
  }) => (
    <form.AppField name={`openingHours.${day}.${period}.${borne}`}>
      {(field) => (
        <field.Input
          isPending={isPending}
          label={
            <>
              {intitule}
              <span className="fr-sr-only"> du {libelle}</span>
            </>
          }
          className={classNames(
            'fr-flex-grow-1 fr-flex-basis-0 fr-min-width-0 fr-m-0',
            className,
          )}
          classes={{
            label: 'fr-text--center fr-text--xs fr-mb-0 fr-pt-2v',
            nativeInputOrTextArea: 'fr-input--clear fr-text--center',
          }}
          nativeInputProps={{ type: 'time' }}
        />
      )}
    </form.AppField>
  ),
})

const DemiJournee = withForm({
  ...informationsPratiquesFormOptions,
  props: proprietesDeLaDemiJournee,
  render: ({ form, isPending, day, period }) => {
    const isOpen = useSelector(
      form.store,
      (state) => state.values.openingHours[day][period].isOpen === true,
    )
    const libelle = `${daysTexts[day]} ${periodsTexts[period]}`

    return (
      <>
        <p className="fr-text--center fr-text-mention--grey fr-text--sm fr-mb-1w">
          <span style={{ textTransform: 'capitalize' }}>{daysTexts[day]}</span>{' '}
          {periodsTexts[period]}
        </p>
        <div
          className={`fr-border fr-border-radius--4 ${
            isOpen ? '' : 'fr-background-alt--grey'
          }`}
        >
          <div className="fr-flex fr-border-bottom">
            <HeureDeLaDemiJournee
              form={form}
              isPending={isPending || !isOpen}
              day={day}
              period={period}
              borne="startTime"
              intitule="Ouverture"
              libelle={libelle}
              className="fr-border-right"
            />
            <HeureDeLaDemiJournee
              form={form}
              isPending={isPending || !isOpen}
              day={day}
              period={period}
              borne="endTime"
              intitule="Fermeture"
              libelle={libelle}
            />
          </div>
          <div className="fr-px-4v fr-py-2v fr-toggle-centre">
            <ToggleSwitch
              className="fr-m-0"
              classes={{ root: 'fr-m-0' }}
              disabled={isPending}
              checked={isOpen}
              label={
                <>
                  Ouvert<span className="fr-sr-only"> le {libelle}</span>
                </>
              }
              labelPosition="left"
              showCheckedHint={false}
              onChange={(checked) => {
                form.setFieldValue(
                  `openingHours.${day}.${period}.isOpen`,
                  checked,
                )
                if (checked) {
                  return
                }
                form.setFieldValue(
                  `openingHours.${day}.${period}.startTime`,
                  '',
                )
                form.setFieldValue(`openingHours.${day}.${period}.endTime`, '')
              }}
            />
          </div>
        </div>
      </>
    )
  },
})

export const ChampsHoraires = withForm({
  ...informationsPratiquesFormOptions,
  props: proprietesDeLaGrille,
  render: ({ form, isPending }) => (
    <div className="fr-grid-row fr-grid-row--gutters fr-mb-2w">
      {jours.flatMap((day) =>
        periodes.map((period) => (
          <div className="fr-col-12 fr-col-sm-6" key={`${day}-${period}`}>
            <DemiJournee
              form={form}
              isPending={isPending}
              day={day}
              period={period}
            />
          </div>
        )),
      )}
    </div>
  ),
})
