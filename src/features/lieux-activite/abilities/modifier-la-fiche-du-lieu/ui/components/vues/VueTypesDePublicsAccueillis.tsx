import Tag from '@codegouvfr/react-dsfr/Tag'
import type {
  PriseEnChargeSpecifique,
  PublicSpecifiquementAdresse,
} from '@gouvfr-anct/lieux-de-mediation-numerique'

export const VueTypesDePublicsAccueillis = ({
  priseEnChargeSpecifique = [],
  toutPublic = false,
  publicsSpecifiquementAdresses = [],
}: {
  priseEnChargeSpecifique?: PriseEnChargeSpecifique[]
  toutPublic?: boolean
  publicsSpecifiquementAdresses?: PublicSpecifiquementAdresse[]
}) => (
  <>
    <div
      className="fr-mt-1w fr-mb-2w"
      data-testid="types-de-pubic-accueillis-prise-en-charge"
    >
      <p className="fr-mb-0">Précisez les publics accueillis dans ce lieu</p>
      {!toutPublic && publicsSpecifiquementAdresses.length > 0 && (
        <ul className="fr-tags-group fr-mt-3v fr-mt-1v">
          {publicsSpecifiquementAdresses.map((publicSpecifiquementAdresse) => (
            <li key={publicSpecifiquementAdresse}>
              <Tag>{publicSpecifiquementAdresse}</Tag>
            </li>
          ))}
        </ul>
      )}
      {!toutPublic && publicsSpecifiquementAdresses.length === 0 && (
        <p className="fr-text--medium fr-mt-2w fr-mb-0">Non renseigné</p>
      )}
      {toutPublic && <Tag className="fr-my-3v">Tout public</Tag>}
    </div>
    <div data-testid="types-de-pubic-accueillis-public-specifiquement-adresse">
      <div className="fr-mb-1w">
        <p className="fr-mb-0">Prise en charge spécifique</p>
        <p className="fr-text--sm fr-mb-0 fr-text-mention--grey">
          Indiquez si le lieu est en mesure d’accompagner et soutenir des
          publics ayant des besoins particuliers.
        </p>
      </div>
      {priseEnChargeSpecifique.length > 0 ? (
        <ul className="fr-tags-group">
          {priseEnChargeSpecifique.map((priseEnCharge) => (
            <li key={priseEnCharge}>
              <Tag>{priseEnCharge}</Tag>
            </li>
          ))}
        </ul>
      ) : (
        <p className="fr-text--medium fr-mb-0">Non renseigné</p>
      )}
    </div>
  </>
)
