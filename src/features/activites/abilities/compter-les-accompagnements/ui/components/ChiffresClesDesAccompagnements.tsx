import { dateAsDayConventional } from '@/libraries/date'
import { numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import {
  BoutonDInformation,
  InformationDepliable,
  TexteDInformation,
} from '@/libraries/ui/components'
import type { TotauxPresentes } from '../presenters/totaux.presenter'

export const ChiffresClesDesAccompagnements = ({
  totalCounts,
  debut,
  fin,
}: {
  totalCounts: TotauxPresentes
  debut?: string | undefined
  fin?: string | undefined
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-6v fr-col-xl-4 fr-col-12">
    <div className="fr-px-8v fr-py-6v fr-border-radius--16 fr-background-alt--brown-caramel fr-width-full">
      <div className="fr-flex fr-align-items-center fr-justify-content-space-between">
        <p className="fr-h2 fr-mb-0">
          {numberToString(totalCounts.accompagnements.total)}
        </p>
        <span
          className="ri-service-line fr-icon--lg"
          style={{
            color: 'var(--brown-caramel-sun-425-moon-901-hover)',
          }}
          aria-hidden
        />
      </div>
      <InformationDepliable>
        <div className="fr-flex fr-align-items-center fr-mt-1v">
          <p className="fr-text--bold fr-text--sm fr-mb-0">
            {pluriel(
              totalCounts.accompagnements.total,
              'Accompagnement',
              'Accompagnements',
            )}
          </p>
          <BoutonDInformation libelle="Plus d’information à propos des accompagnements" />
        </div>
        <TexteDInformation>
          <p className="fr-text--sm fr-mb-0">
            {numberToString(totalCounts.accompagnements.total)} accompagnements
            au total dont&nbsp;:
          </p>
          <ul className="fr-text--sm fr-mb-1w">
            <li>
              {numberToString(totalCounts.accompagnements.individuels.total)}{' '}
              {pluriel(
                totalCounts.accompagnements.individuels.total,
                'accompagnement individuel',
                'accompagnements individuels',
              )}
            </li>
            <li>
              {numberToString(totalCounts.activites.collectifs.participants)}{' '}
              {pluriel(
                totalCounts.activites.collectifs.participants,
                'participation',
                'participations',
              )}{' '}
              lors de {numberToString(totalCounts.activites.collectifs.total)}{' '}
              ateliers*
            </li>
          </ul>
          <p className="fr-text--sm fr-mb-0">
            *Les ateliers collectifs comptent pour 1 accompagnement par
            participant. Ex&nbsp;: Un atelier collectif avec 10 participants
            compte pour 10 accompagnements.
          </p>
        </TexteDInformation>
      </InformationDepliable>
    </div>
    <div className="fr-px-8v fr-py-6v fr-border-radius--16 fr-background-alt--brown-caramel fr-flex-grow-1">
      <div className="fr-flex fr-align-items-center fr-justify-content-space-between">
        <p className="fr-h2 fr-mb-0 fr-text--nowrap">
          {numberToString(totalCounts.beneficiaires.total)}
        </p>
        <span
          className="ri-user-heart-line fr-icon--lg"
          style={{
            color: 'var(--brown-caramel-sun-425-moon-901-hover)',
          }}
          aria-hidden
        />
      </div>
      <div className="fr-mt-2v">
        <p className="fr-text--sm fr-text--bold fr-mb-0">
          {pluriel(
            totalCounts.beneficiaires.total,
            'Bénéficiaire accompagné',
            'Bénéficiaires accompagnés',
          )}
        </p>
        {totalCounts.beneficiaires.nouveaux !== 0 && (
          <InformationDepliable>
            <div className="fr-flex fr-align-items-center">
              <p className="fr-text--medium fr-text-label--blue-france fr-mb-0">
                dont{' '}
                <span className="fr-text--bold">
                  {totalCounts.beneficiaires.nouveaux}
                </span>{' '}
                {totalCounts.beneficiaires.nouveaux === 1
                  ? 'nouveau'
                  : 'nouveaux'}
              </p>
              {debut && fin && (
                <BoutonDInformation libelle="Plus d’information à propos du nombre de nouveaux bénéficiaires accompagnés" />
              )}
            </div>
            {debut && fin && (
              <TexteDInformation>
                <p className="fr-text--sm fr-mb-0">
                  Nombre de nouveaux bénéficiaires entre le{' '}
                  {dateAsDayConventional(new Date(debut))} et le{' '}
                  {dateAsDayConventional(new Date(fin))}.
                </p>
              </TexteDInformation>
            )}
          </InformationDepliable>
        )}
      </div>
      <ul className="fr-raw-list fr-text-mention--grey fr-text--sm fr-mb-0 fr-mt-4v">
        <li>
          <strong>{numberToString(totalCounts.beneficiaires.suivis)}</strong>{' '}
          {pluriel(
            totalCounts.beneficiaires.suivis,
            'bénéficiaire suivi',
            'bénéficiaires suivis',
          )}
        </li>
        <li>
          <InformationDepliable>
            <div className="fr-flex fr-align-items-center">
              <span>
                <strong>
                  {numberToString(totalCounts.beneficiaires.anonymes)}
                </strong>{' '}
                {pluriel(
                  totalCounts.beneficiaires.anonymes,
                  'bénéficiaire anonyme',
                  'bénéficiaires anonymes',
                )}
              </span>
              <BoutonDInformation libelle="Plus d’information à propos des bénéficiaires anonymes" />
            </div>
            <TexteDInformation>
              <p className="fr-text--sm fr-mb-0">
                Les bénéficiaires anonymes sont comptabilisés comme 1 nouveau
                bénéficiaire à chaque accompagnement.
              </p>
            </TexteDInformation>
          </InformationDepliable>
        </li>
      </ul>
    </div>
  </div>
)
