import { headerFooterDisplayItem } from '@codegouvfr/react-dsfr/Display'
import Footer from '@codegouvfr/react-dsfr/Footer'
import { projectTitle } from '@/configuration/projet'
import { publicFooterProps } from '../labels/pied-de-page.labels'

const intituleDeLAccueil = () =>
  `Accueil - ${projectTitle()} - Agence nationale de la cohésion des territoires`

const PublicFooter = () => {
  return (
    <Footer
      accessibility={publicFooterProps.accessibility}
      accessibilityLinkProps={publicFooterProps.accessibilityLinkProps}
      brandTop={
        <>
          République
          <br />
          Française
        </>
      }
      operatorLogo={{
        imgUrl: '/images/logo-anct.svg',
        alt: intituleDeLAccueil(),
        orientation: 'horizontal',
      }}
      homeLinkProps={{
        href: '/',
        title: intituleDeLAccueil(),
      }}
      bottomItems={[...publicFooterProps.bottomItems, headerFooterDisplayItem]}
    />
  )
}
export default PublicFooter
