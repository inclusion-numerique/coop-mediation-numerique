import { minify } from 'html-minifier-terser'
import mjml2html from 'mjml'

export const compileMjml = async (mjmlTemplate: string): Promise<string> =>
  minify((await mjml2html(mjmlTemplate, { validationLevel: 'strict' })).html, {
    collapseWhitespace: true,
  })
