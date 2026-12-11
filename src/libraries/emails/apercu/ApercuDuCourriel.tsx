import mjml2html from 'mjml-browser'

const LARGEUR_D_UN_COURRIEL = 640

export const courrielEnHtml = (mjml: () => string) => async () => ({
  html: (await mjml2html(mjml(), { validationLevel: 'strict' })).html,
})

const ajusterLaHauteur = (cadre: HTMLIFrameElement) => {
  cadre.style.height = `${cadre.contentDocument?.documentElement.scrollHeight ?? 0}px`
}

export const ApercuDuCourriel = ({ html }: { html: string }) => (
  <iframe
    title="Aperçu du courriel"
    srcDoc={html}
    width={LARGEUR_D_UN_COURRIEL}
    onLoad={(evenement) => ajusterLaHauteur(evenement.currentTarget)}
    className="fr-display-block"
    style={{ border: 0 }}
  />
)
