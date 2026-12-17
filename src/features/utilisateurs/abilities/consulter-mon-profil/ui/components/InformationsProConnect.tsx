import Notice from '@codegouvfr/react-dsfr/Notice'
import Link from 'next/link'

export const InformationsProConnect = ({
  email,
  name,
  phone,
}: {
  email: string
  name?: string | null
  phone?: string | null
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-6v">
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Prénom Nom</p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-nom"
      >
        {name}
      </p>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">
        Numéro de téléphone professionnel
      </p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-complement-adresse"
      >
        {(phone?.length ?? 0) > 0 ? phone : 'Non renseigné'}
      </p>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Adresse e-mail</p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="informations-generales-nom"
      >
        {email}
      </p>
    </div>
    <Notice
      className="fr-notice--flex fr-align-items-center"
      title={
        <span className="fr-text--regular fr-text--sm fr-text-default--grey">
          Pour des raisons de sécurité, ProConnect ne propose pas le changement
          d'adresse email.
          <br />
          Vous souhaitez changer d’adresse email&nbsp;?{' '}
          <Link
            className="fr-link fr-text--sm"
            href="https://docs.numerique.gouv.fr/docs/61b72695-b954-4273-9cb4-37cab5d0d407"
            target="_blank"
            rel="noreferrer"
          >
            Consultez notre centre d’aide
          </Link>
        </span>
      }
    />
  </div>
)
