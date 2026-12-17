import { HorairesDOuverture } from './HorairesDOuverture'

export const VueInformationsPratiques = ({
  sitesWeb,
  ficheAccesLibre,
  priseRdv,
  horaires,
}: {
  sitesWeb: readonly string[]
  ficheAccesLibre?: string | null
  priseRdv?: string | null
  horaires?: string | null
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-6v">
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Site internet du lieu</p>
      <div data-testid="informations-pratiques-site-web">
        {sitesWeb.length > 0 ? (
          <ul className="fr-raw-list">
            {sitesWeb.map((site) => (
              <li key={site}>
                <a
                  className="fr-link"
                  href={site}
                  target="_blank"
                  rel="noreferrer"
                >
                  {site}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="fr-text--medium fr-mb-0">Non renseigné</p>
        )}
      </div>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Accessibilité</p>
      <div data-testid="informations-pratiques-accessibilite">
        {ficheAccesLibre ? (
          <p className="fr-mb-0">
            <a
              className="fr-link"
              href={ficheAccesLibre}
              target="_blank"
              rel="noreferrer"
            >
              Retrouvez les informations d’accessibilité via ce lien
            </a>
          </p>
        ) : (
          <p className="fr-text--medium fr-mb-0">Non renseignée</p>
        )}
      </div>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">
        Prise de rendez-vous en ligne{' '}
      </p>
      <div data-testid="informations-pratiques-prise-rdv">
        {priseRdv ? (
          <p className="fr-mb-0">
            <a
              className="fr-link"
              href={priseRdv}
              target="_blank"
              rel="noreferrer"
            >
              Prenez rendez-vous en ligne via ce lien
            </a>
          </p>
        ) : (
          <p className="fr-text--medium fr-mb-0">Non renseignée</p>
        )}
      </div>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">
        Horaires d'ouverture du lieu
      </p>
      <div data-testid="informations-pratiques-horaires">
        {horaires ? (
          <HorairesDOuverture className="fr-mt-1w" horaires={horaires} />
        ) : (
          <p className="fr-text--medium fr-mb-0">Non renseigné</p>
        )}
      </div>
    </div>
  </div>
)
