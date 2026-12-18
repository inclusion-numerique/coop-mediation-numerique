import sanitizeHtml from 'sanitize-html'

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'code',
    'pre',
    'blockquote',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'ul',
    'ol',
    'li',
    'hr',
    'a',
  ],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', {
      rel: 'noopener noreferrer nofollow',
    }),
  },
}

const sansLienInerte: sanitizeHtml.IOptions = {
  ...options,
  transformTags: {
    a: (tagName, attribs) =>
      attribs['href'] === undefined
        ? { tagName: 'span', attribs: {} }
        : { tagName, attribs },
  },
}

export const assainirLeTexteRiche = (html: string): string =>
  sanitizeHtml(sanitizeHtml(html, options), sansLienInerte)
