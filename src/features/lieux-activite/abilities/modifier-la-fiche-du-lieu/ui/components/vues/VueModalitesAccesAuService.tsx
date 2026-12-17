import Tag from '@codegouvfr/react-dsfr/Tag'
import { type Frais as FraisACharge } from '@gouvfr-anct/lieux-de-mediation-numerique'
import Link from 'next/link'
import { telephoneDisplayString } from '@/libraries/telephone'

export const VueModalitesAccesAuService = ({
  fraisACharge = [],
  modalitesAcces,
}: {
  fraisACharge?: FraisACharge[]
  modalitesAcces?: {
    surPlace?: boolean | null
    parTelephone?: boolean | null
    parMail?: boolean | null
    numeroTelephone?: string | null
    adresseMail?: string | null
  }
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-4v">
    <div data-testid="modalites-acces">
      <p className="fr-mb-0">Modalités d’accès</p>
      <p className="fr-text--sm fr-text-mention--grey fr-mb-1w">
        Indiquez comment bénéficier de ses services. Sélectionnez un ou
        plusieurs choix.
      </p>
      {modalitesAcces?.surPlace ||
      modalitesAcces?.parTelephone ||
      modalitesAcces?.parMail ? (
        <ul className="fr-tags-group">
          {modalitesAcces?.surPlace && (
            <li>
              <Tag>Se présenter sur place</Tag>
            </li>
          )}
          {modalitesAcces?.parTelephone && (
            <li>
              <Tag>Téléphoner</Tag>
            </li>
          )}
          {modalitesAcces?.parMail && (
            <li>
              <Tag>Contacter par mail</Tag>
            </li>
          )}
        </ul>
      ) : (
        <p className="fr-text--medium fr-mb-0">Non renseigné</p>
      )}
    </div>
    {modalitesAcces?.numeroTelephone && (
      <div data-testid="modalites-acces-numero-de-telephone">
        <p className="fr-text-mention--grey fr-mb-0">Téléphone de contact</p>
        <p className="fr-text--medium fr-mb-0">
          {telephoneDisplayString(modalitesAcces.numeroTelephone)}
        </p>
      </div>
    )}
    {modalitesAcces?.adresseMail && (
      <div data-testid="modalites-acces-adresse-mail">
        <p className="fr-text-mention--grey fr-mb-0">Adresse mail de contact</p>
        <p className="fr-mb-0">
          <Link
            className="fr-link"
            href={`mailto:${modalitesAcces?.adresseMail}`}
          >
            {modalitesAcces?.adresseMail}
          </Link>
        </p>
      </div>
    )}
    <div data-testid="modalites-acces-frais-a-charge">
      <div className="fr-mb-1w">
        <p className="fr-mb-0">Frais à charge</p>
        <p className="fr-text--sm fr-mb-0 fr-text-mention--grey">
          Indiquez les types d’accompagnements proposés dans ce lieu.
        </p>
      </div>
      {fraisACharge.length > 0 ? (
        <ul className="fr-tags-group">
          {fraisACharge.map((frais) => (
            <li key={frais}>
              <Tag>{frais}</Tag>
            </li>
          ))}
        </ul>
      ) : (
        <p className="fr-text--medium fr-mb-0">Non renseigné</p>
      )}
    </div>
  </div>
)
