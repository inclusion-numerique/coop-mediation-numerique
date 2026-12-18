import classNames from 'classnames'
import type { AnalyseResponse } from '@/features/beneficiaire/abilities/importer-beneficiaires/domain/analyse-de-l-import'
import { LigneDeLAnalyse } from './LigneDeLAnalyse'

const analysisTableHeaders = [
  'Statut',
  'Nom',
  'Prénom',
  'Année de naissance',
  'Commune de résidence',
  'E-mail',
  'Genre',
  'Notes supplémentaires',
]

const communeHeaderIndex = 4
const COLONNES_DE_LA_COMMUNE = 3

export const TableauDeLAnalyse = ({
  rows,
}: {
  rows: AnalyseResponse['analysis']['rows']
}) => (
  <section
    aria-label="Bénéficiaires du fichier"
    tabIndex={0}
    className={classNames('fr-beneficiaire-import-table', 'fr-mt-6v')}
  >
    <div className={classNames('fr-table')} data-fr-js-table="true">
      <div className={classNames('fr-table__wrapper')}>
        <div className={classNames('fr-table__container')}>
          <div className={classNames('fr-table__content')}>
            <table
              aria-label="Bénéficiaires à importer"
              data-fr-js-table-element="true"
            >
              <thead>
                <tr>
                  {analysisTableHeaders.map((header, index) => (
                    <th
                      scope="col"
                      key={header}
                      colSpan={
                        communeHeaderIndex === index
                          ? COLONNES_DE_LA_COMMUNE
                          : undefined
                      }
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index}>
                    <LigneDeLAnalyse row={row} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>
)
