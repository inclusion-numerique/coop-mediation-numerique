export const publicFooterProps = {
  accessibility: 'non compliant' as const,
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
}
