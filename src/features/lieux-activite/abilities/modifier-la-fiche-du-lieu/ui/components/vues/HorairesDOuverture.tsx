import type { NullableTime } from '@gouvfr-anct/timetable-to-osm-opening-hours'
import classNames from 'classnames'
import { safeToTimetableOpeningHours } from '@/features/lieux-activite/abilities/modifier-la-fiche-du-lieu/ui/presenters/horaires-d-ouverture.presenter'

const JOURS_DE_LA_SEMAINE = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const OpeningHoursRange = ({
  startTime,
  endTime,
}: {
  startTime: NullableTime
  endTime: NullableTime
}) => [startTime, endTime].join(' - ').replace(':', 'h')

const OpeningHoursComment = ({ horaires }: { horaires: string }) => {
  const comment = horaires?.match(/".+"/g)?.toString().replaceAll('"', '')
  return (
    comment && (
      <p className="fr-text--sm fr-text-mention--grey fr-mb-0">
        <i>{comment}</i>
      </p>
    )
  )
}

export const HorairesDOuverture = ({
  horaires,
  className,
}: {
  horaires: string
  className?: string
}) => (
  <div
    className={classNames(
      className,
      'fr-flex fr-direction-column fr-flex-gap-2v',
    )}
  >
    <ul className="fr-raw-list fr-flex fr-direction-column fr-flex-gap-2v">
      {Object.entries(safeToTimetableOpeningHours(new Date())(horaires)).map(
        ([day, daySchedule], index) => (
          <li key={day} className="fr-flex fr-flex-gap-4v">
            <span className="fr-text--medium" style={{ width: '38px' }}>
              {JOURS_DE_LA_SEMAINE[index]}.
            </span>
            <span>
              {daySchedule.am.isOpen ? (
                <OpeningHoursRange {...daySchedule.am} />
              ) : (
                'Fermé'
              )}
            </span>
            <span>/</span>
            <span>
              {daySchedule.pm.isOpen ? (
                <OpeningHoursRange {...daySchedule.pm} />
              ) : (
                'Fermé'
              )}
            </span>
          </li>
        ),
      )}
    </ul>
    <OpeningHoursComment horaires={horaires} />
  </div>
)
