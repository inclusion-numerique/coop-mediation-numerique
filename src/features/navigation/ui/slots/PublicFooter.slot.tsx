import { headerFooterDisplayItem } from '@codegouvfr/react-dsfr/Display'
import Footer, { type FooterProps } from '@codegouvfr/react-dsfr/Footer'
import { projectTitle } from '@/configuration/projet'

const intituleDeLAccueil = () =>
  `Accueil - ${projectTitle()} - Agence nationale de la cohésion des territoires`

export const publicFooterProps = {
  accessibility: 'non compliant',
  accessibilityLinkProps: { href: '/accessibilite' },
  bottomItems: [
    {
      text: 'Plan du site',
      linkProps: { href: '/plan-du-site' },
    },
    {
      text: 'Mentions légales',
      linkProps: { href: '/mentions-legales' },
    },
    {
      text: 'Politique de confidentialité',
      linkProps: { href: '/confidentialite' },
    },
    {
      text: `Conditions générales d'utilisation`,
      linkProps: { href: '/cgu' },
    },
    {
      text: 'Code source',
      linkProps: {
        href: 'https://github.com/inclusion-numerique/coop-mediation-numerique',
        target: '_blank',
        rel: 'noreferrer',
      },
    },
    {
      text: `Budget`,
      linkProps: {
        href: 'https://docs.numerique.gouv.fr/docs/88e3bfdf-4a7a-4331-8d13-3778dbb3ec5b/',
        target: '_blank',
        rel: 'noreferrer',
      },
    },
    {
      text: `Statistiques`,
      linkProps: { href: '/statistiques' },
    },
  ],
} satisfies Pick<
  FooterProps,
  'accessibility' | 'accessibilityLinkProps' | 'bottomItems'
>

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
