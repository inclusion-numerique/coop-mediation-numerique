import type { FicheOutil } from '../labels/fiches/fiche-outil.labels'

const COTE_DU_PICTOGRAMME = 36

export const Hero = ({
  title,
  illustration,
  illustrationWidth,
  pictogram: Pictogram,
  description,
  website,
  websiteLinkLabel,
}: Pick<
  FicheOutil,
  'title' | 'illustration' | 'pictogram' | 'description' | 'website'
> & {
  illustrationWidth?: number | undefined
  websiteLinkLabel?: string | undefined
}) => (
  <section className="fr-py-8v fr-px-12v fr-mb-3w fr-border-radius--16 fr-background-alt--brown-caramel fr-grid-row">
    <div className="fr-col-lg-8">
      <Pictogram
        width={illustrationWidth ?? COTE_DU_PICTOGRAMME}
        height={COTE_DU_PICTOGRAMME}
        aria-hidden
      />
      <h1 className="fr-h4 fr-text-title--blue-france fr-mb-0">{title}</h1>
      <p className="fr-mb-3v">{description}</p>
      <a
        className="fr-link"
        target="_blank"
        rel="noreferrer"
        title={`${websiteLinkLabel ?? 'Voir le site'} ${title} - nouvel onglet`}
        href={website}
      >
        {websiteLinkLabel ?? 'Voir le site'}
      </a>
    </div>
    <div className="fr-col-auto fr-ml-auto fr-mr-lg-0">
      <img style={{ width: 180, height: 180 }} src={illustration} alt="" />
    </div>
  </section>
)
