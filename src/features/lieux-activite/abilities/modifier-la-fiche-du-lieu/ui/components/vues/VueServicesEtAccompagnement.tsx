import type {
  ModaliteAccompagnement,
  Service,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { modaliteAccompagnementIcons } from '@/features/lieux-activite/ui/labels/options-du-lieu.labels'

export const VueServicesEtAccompagnement = ({
  services = [],
  modalitesAccompagnement = [],
}: {
  services?: Service[]
  modalitesAccompagnement?: ModaliteAccompagnement[]
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-4v">
    <div data-testid="services-et-accompagnement-services">
      <div className="fr-mb-3v">
        <p className="fr-mb-0">
          Thématiques des services d’inclusion numérique
        </p>
        <p className="fr-text--sm fr-mb-0 fr-text-mention--grey">
          Renseignez ici les services proposés dans ce lieu.
        </p>
      </div>
      {services.length > 0 ? (
        <ul>
          {services.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>
      ) : (
        <p className="fr-text--medium fr-mb-0">Non renseigné</p>
      )}
    </div>
    <div data-testid="services-et-accompagnement-modalite-accompagnements">
      <p className="fr-mb-3v">Types d’accompagnements proposés</p>
      {modalitesAccompagnement.length > 0 ? (
        <ul className="fr-list-group fr-flex fr-flex-wrap fr-flex-gap-3v">
          {modalitesAccompagnement.map((modaliteAccompagnement) => {
            const Icon = modaliteAccompagnementIcons[modaliteAccompagnement]
            return (
              <li
                key={modaliteAccompagnement}
                className="fr-background-alt--blue-france fr-pr-6v fr-py-2v fr-border-radius--8 fr-flex fr-align-items-center fr-text--break-anywhere"
              >
                <span className="fr-flex fr-px-4v">
                  <Icon width={32} height={32} />
                </span>
                {modaliteAccompagnement}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="fr-text--medium fr-mb-0">Non renseigné</p>
      )}
    </div>
  </div>
)
