import Notice from '@codegouvfr/react-dsfr/Notice'
import { pluriel } from '@/libraries/pluriel'
import { IconInSquare } from '@/libraries/ui/components'

const equipeIdentifiee = (nombre: number) => (
  <>
    <div className="fr-width-full fr-border-radius--8 fr-p-6v fr-border fr-my-6v fr-flex fr-align-items-center fr-flex-gap-3v">
      <img alt="" src="/images/iconographie/profil-conseiller-numerique.svg" />
      <p className="fr-h2 fr-mb-0">{nombre}</p>
      <p className="fr-mb-0">
        {pluriel(
          nombre,
          'Conseiller numérique identifié',
          'Conseillers numériques identifiés',
        )}
      </p>
    </div>
    <Notice
      className="fr-notice--flex"
      title={
        <span className="fr-text--regular fr-text-default--grey fr-ml-1w">
          Retrouvez et gérez la liste des conseillers numériques que vous
          coordonnez sur votre espace dans la section{' '}
          <strong>Mon équipe</strong>.
        </span>
      }
    />
  </>
)

const EQUIPE_VIDE = (
  <>
    <div className="fr-width-full fr-border-radius--8 fr-p-6v fr-border fr-my-6v fr-flex fr-align-items-center fr-flex-gap-3v">
      <p className="fr-h2 fr-mb-0">0</p>
      <p className="fr-mb-0">Membres identifiés</p>
    </div>
    <Notice
      className="fr-notice--flex"
      title={
        <span className="fr-text--regular fr-text-default--grey fr-ml-1w">
          Vous pourrez inviter des médiateur·rice·s numériques (dont des
          conseillers numériques) que vous souhaitez coordonner sur votre espace
          dans la section <strong>Mon équipe</strong>.
        </span>
      }
    />
  </>
)

export const MonEquipeAuRecapitulatif = ({ nombre }: { nombre: number }) => (
  <>
    <hr className="fr-separator-12v" />
    <div className="fr-flex fr-align-items-center fr-flex-gap-3v fr-mt-12v fr-mb-6v">
      <IconInSquare iconId="ri-group-2-line" size="small" />
      <h2 className="fr-h6 fr-mb-0 fr-text-title--blue-france">Mon équipe</h2>
    </div>
    {nombre > 0 ? equipeIdentifiee(nombre) : EQUIPE_VIDE}
  </>
)
