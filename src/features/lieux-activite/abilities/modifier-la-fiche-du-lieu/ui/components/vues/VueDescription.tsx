import Tag from '@codegouvfr/react-dsfr/Tag'
import type { FormationLabelPropose as FormationLabel } from '@/features/lieux-activite/domain/nomenclatures'

export const VueDescription = ({
  presentationResume,
  presentationDetail,
  formationsLabels,
}: {
  presentationResume?: string | null
  presentationDetail?: string | null
  formationsLabels?: FormationLabel[] | null
}) => (
  <div className="fr-flex fr-direction-column fr-flex-gap-6v">
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Résumé</p>
      <p
        className="fr-text--medium fr-mb-0"
        data-testid="description-presentation-resume"
      >
        {(presentationResume?.length ?? 0) > 0
          ? presentationResume
          : 'Non renseignée'}
      </p>
    </div>
    <div>
      <p className="fr-text-mention--grey fr-mb-0">Présentation</p>
      <div
        className="fr-text--medium"
        data-testid="description-presentation-detail"
      >
        {presentationDetail?.includes('<') && (
          <div
            dangerouslySetInnerHTML={{
              __html: presentationDetail,
            }}
          />
        )}
        {!presentationDetail?.includes('<') && (
          <p className="fr-mb-0">{presentationDetail || 'Non renseigné'}</p>
        )}
      </div>
    </div>
    {formationsLabels != null && formationsLabels.length > 0 && (
      <div>
        <p className="fr-text-mention--grey fr-mb-0">Formations et labels</p>
        <ul className="fr-tags-group fr-mt-3v">
          {formationsLabels.map((formationLabel) => (
            <li key={formationLabel}>
              <Tag>{formationLabel}</Tag>
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
)
