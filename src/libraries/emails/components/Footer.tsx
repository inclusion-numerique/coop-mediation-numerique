import {
  MjmlColumn,
  MjmlDivider,
  MjmlImage,
  MjmlSection,
} from '@faire/mjml-react'
import { emailAssetUrl } from '@/libraries/emails/email-asset-url'

const Footer = ({
  padding = '15px 15px 0 15px',
  urlDeBase,
}: {
  padding?: string | number
  urlDeBase: string
}) => (
  <>
    <MjmlSection padding={padding}>
      <MjmlColumn>
        <MjmlDivider
          border-width="1px"
          border-style="solid"
          border-color="#DDD"
        />
      </MjmlColumn>
    </MjmlSection>
    <MjmlSection paddingBottom="8px">
      <MjmlColumn width="24%" verticalAlign="middle">
        <MjmlImage
          align="left"
          src={emailAssetUrl(urlDeBase, '/email/fr.svg')}
          alt="République Française"
        />
      </MjmlColumn>
      <MjmlColumn width="76%" verticalAlign="middle">
        <MjmlImage
          align="left"
          width={200}
          src={emailAssetUrl(urlDeBase, '/email/logo_anct.svg')}
          alt="Agence nationale de la cohésion des territoires"
        />
      </MjmlColumn>
    </MjmlSection>
  </>
)

export default Footer
