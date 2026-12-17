import Tag from '@codegouvfr/react-dsfr/Tag'
import { type Typologie } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { typologieLibelles } from '@/features/lieux-activite/ui/labels/typologie.labels'
import { pluriel } from '@/libraries/pluriel'

export const VueInformationsGenerales = ({
  nom,
  adresse,
  commune,
  codePostal,
  lieuItinerant,
  complementAdresse,
  siret,
  nomUsage,
  typologies,
}: {
  nom: string
  adresse: string
  commune: string
  codePostal: string
  lieuItinerant?: boolean | null
  complementAdresse?: string | null
  siret?: string | null
  nomUsage?: string | null
  typologies?: Typologie[] | null
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-6v">
    <div>
      <p className="fr-text-mention--grey fr-mb-0">
        {siret ? 'Raison sociale' : 'Nom de la structure'}
      </p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-nom"
      >
        {nom}
      </p>
    </div>
    {nomUsage && nomUsage !== nom && (
      <div>
        <p className="fr-text-mention--grey fr-mb-0">Nom d'usage</p>
        <p
          className="fr-text--medium fr-mb-0"
          data-testid="informations-generales-nom-usage"
        >
          {nomUsage}
        </p>
      </div>
    )}
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Adresse</p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-adresse"
      >
        {adresse}, {codePostal} {commune}
      </p>
    </div>
    {lieuItinerant && (
      <div data-testid="informations-generales-lieu-itinerant">
        <p className="fr-text-mention--grey fr-mb-0">
          <span
            className="fr-icon-bus-line fr-text-label--blue-france fr-mr-1w"
            aria-hidden
          />
          Lieu itinérant
        </p>
      </div>
    )}
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Complément d’adresse</p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-complement-adresse"
      >
        {(complementAdresse?.length ?? 0) > 0
          ? complementAdresse
          : 'Non renseigné'}
      </p>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">
        {pluriel(typologies?.length ?? 0, 'Typologie', 'Typologies')}
      </p>
      {(typologies?.length ?? 0) > 0 ? (
        <ul className="fr-tags-group fr-mt-3v">
          {typologies?.map((typologie) => (
            <li key={typologie}>
              <Tag>{typologieLibelles[typologie]}</Tag>
            </li>
          ))}
        </ul>
      ) : (
        <p className="fr-text--medium fr-mb-0">Non renseigné</p>
      )}
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">SIRET structure</p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-pivot"
      >
        {(siret?.length ?? 0) > 0 ? siret : 'Non renseigné'}
      </p>
    </div>
  </div>
)
