import mjml2html from 'mjml-browser'

export const courrielEnHtml = (mjml: () => string) => async () => ({
  html: (await mjml2html(mjml(), { validationLevel: 'strict' })).html,
})
