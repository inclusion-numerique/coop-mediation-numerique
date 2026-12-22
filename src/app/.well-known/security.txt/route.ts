export const dynamic = 'force-static'

export const GET = () =>
  new Response(`Contact: mailto:security@incubateur.anct.gouv.fr
Policy: https://github.com/inclusion-numerique/coop-mediation-numerique/blob/main/SECURITY.md
Preferred-Languages: fr, en
Canonical: https://coop-numerique.anct.gouv.fr/.well-known/security.txt
Expires: 2027-11-18T00:00:00.000Z
`)
