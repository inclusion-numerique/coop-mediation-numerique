import Tag from '@codegouvfr/react-dsfr/Tag'

export const FiltresDeLExport = ({
  libelles,
  messageSansFiltre,
}: {
  libelles: readonly string[]
  messageSansFiltre: string
}) =>
  libelles.length > 0 ? (
    <div className="fr-my-6v">
      <p className="fr-mb-2v">Vous avez appliqué les filtres suivants&nbsp;:</p>
      <ul className="fr-tags-group">
        {libelles.map((libelle) => (
          <li className="fr-line-height-1" key={libelle}>
            <Tag small>{libelle}</Tag>
          </li>
        ))}
      </ul>
    </div>
  ) : (
    <p className="fr-my-6v">{messageSansFiltre}</p>
  )
