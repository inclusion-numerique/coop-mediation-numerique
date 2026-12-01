import {
  MjmlButton,
  MjmlColumn,
  MjmlSection,
  MjmlText,
} from '@faire/mjml-react'
import { renderToMjml } from '@faire/mjml-react/utils/renderToMjml'
import { projectTitle } from '@/configuration/projet'
import { getServerBaseUrl } from '@/configuration/projet/serveur'
import { formatInTimeZone, fr } from '@/libraries/date'
import { brandColor, emailAssetUrl } from '@/libraries/emails'
import { LayoutWithFooter } from '@/libraries/emails/components'

const CHEMIN_DE_L_EQUIPE = '/coop/mon-equipe'

type DepartDUnMembre = {
  mediateur: string
  le: Date
}

const jourDuDepart = (le: Date): string =>
  formatInTimeZone(le, 'Europe/Paris', 'd MMMM yyyy', { locale: fr })

const lienDeLEquipe = (): string =>
  emailAssetUrl(getServerBaseUrl(), CHEMIN_DE_L_EQUIPE)

export const sujetDuDepart = (mediateur: string): string =>
  `${mediateur} a quitté votre équipe`

export const departDUnMembre = {
  text: ({ mediateur, le }: DepartDUnMembre): string =>
    `${mediateur} a quitté votre équipe le ${jourDuDepart(le)}.

Vous n’avez plus accès à ses statistiques d’activités et cette personne n’apparaît plus parmi les membres de votre équipe.

Retrouvez les membres de votre équipe sur la page Mon équipe :
${lienDeLEquipe()}
`,
  mjml: ({ mediateur, le }: DepartDUnMembre): string =>
    renderToMjml(
      <LayoutWithFooter
        projectTitle={projectTitle()}
        urlDeBase={getServerBaseUrl()}
        title={sujetDuDepart(mediateur)}
        preview={`${mediateur} a quitté votre équipe le ${jourDuDepart(le)}`}
      >
        <MjmlSection padding={15}>
          <MjmlColumn>
            <MjmlText
              fontWeight="700"
              fontSize="28px"
              color={brandColor}
              lineHeight="36px"
            >
              {mediateur} a quitté votre équipe.
            </MjmlText>
            <MjmlText>
              {mediateur} a quitté votre équipe le{' '}
              <strong>{jourDuDepart(le)}</strong>. Vous n’avez plus accès à ses
              statistiques d’activités et cette personne n’apparaît plus parmi
              les membres de votre équipe.
            </MjmlText>
            <MjmlButton
              width="100%"
              fontWeight="500"
              fontSize="18px"
              href={lienDeLEquipe()}
            >
              Voir mon équipe
            </MjmlButton>
          </MjmlColumn>
        </MjmlSection>
      </LayoutWithFooter>,
    ),
}
