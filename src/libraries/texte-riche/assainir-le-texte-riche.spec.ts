import { describe, expect, it } from 'vitest'
import { assainirLeTexteRiche } from './assainir-le-texte-riche'

const TOUTES_LES_BALISES_PERMISES =
  '<p>a<br />b</p><b>b</b><i>i</i><u>u</u><s>s</s><pre><code>c</code></pre><blockquote>q</blockquote><h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6><ol><li>o</li></ol><hr />'

describe('assainir un texte riche', () => {
  it('garde la mise en forme de l’éditeur', () => {
    expect(
      assainirLeTexteRiche(
        '<p><strong>Gras</strong> <em>italique</em></p><ul><li>un</li></ul>',
      ),
    ).toBe('<p><strong>Gras</strong> <em>italique</em></p><ul><li>un</li></ul>')
  })

  it('retire un script', () => {
    expect(assainirLeTexteRiche('<p>a</p><script>alert(1)</script>')).toBe(
      '<p>a</p>',
    )
  })

  it('retire un attribut de gestionnaire d’événement', () => {
    expect(assainirLeTexteRiche('<p onclick="alert(1)">a</p>')).toBe('<p>a</p>')
  })

  it('retire une image', () => {
    expect(assainirLeTexteRiche('<img src=x onerror="alert(1)">')).toBe('')
  })

  it('retire un cadre et son contenu', () => {
    expect(
      assainirLeTexteRiche(
        '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
      ),
    ).toBe('')
  })

  it('remplace un lien javascript par son texte', () => {
    expect(assainirLeTexteRiche('<a href="javascript:alert(1)">a</a>')).toBe(
      'a',
    )
  })

  it('garde un lien web en l’ouvrant sans transmettre la page d’origine', () => {
    expect(assainirLeTexteRiche('<a href="https://exemple.fr">a</a>')).toBe(
      '<a href="https://exemple.fr" rel="noopener noreferrer nofollow">a</a>',
    )
  })

  it('garde chaque balise de mise en forme permise', () => {
    expect(assainirLeTexteRiche(TOUTES_LES_BALISES_PERMISES)).toBe(
      TOUTES_LES_BALISES_PERMISES,
    )
  })

  it('garde un lien web non chiffré et sa cible', () => {
    expect(
      assainirLeTexteRiche('<a href="http://exemple.fr" target="_blank">a</a>'),
    ).toBe(
      '<a href="http://exemple.fr" target="_blank" rel="noopener noreferrer nofollow">a</a>',
    )
  })

  it('garde un lien vers une adresse électronique', () => {
    expect(assainirLeTexteRiche('<a href="mailto:a@exemple.fr">a</a>')).toBe(
      '<a href="mailto:a@exemple.fr" rel="noopener noreferrer nofollow">a</a>',
    )
  })

  it('remplace un lien relatif au protocole par son texte', () => {
    expect(assainirLeTexteRiche('<a href="//exemple.fr">a</a>')).toBe('a')
  })

  it('remplace un lien sans cible par son texte', () => {
    expect(assainirLeTexteRiche('<p><a>a</a></p>')).toBe('<p>a</p>')
  })

  it('ferme au bon endroit le lien qui suit un lien sans cible', () => {
    expect(
      assainirLeTexteRiche(
        '<p><a>a</a> texte <a href="https://exemple.fr">lien</a> fin</p>',
      ),
    ).toBe(
      '<p>a texte <a href="https://exemple.fr" rel="noopener noreferrer nofollow">lien</a> fin</p>',
    )
  })

  it('ferme au bon endroit le lien qui suit un lien javascript', () => {
    expect(
      assainirLeTexteRiche(
        '<p><a href="javascript:alert(1)">x</a> puis <a href="https://exemple.fr">lien</a> fin</p>',
      ),
    ).toBe(
      '<p>x puis <a href="https://exemple.fr" rel="noopener noreferrer nofollow">lien</a> fin</p>',
    )
  })

  it('garde un lien relatif', () => {
    expect(assainirLeTexteRiche('<a href="/coop">a</a>')).toBe(
      '<a href="/coop" rel="noopener noreferrer nofollow">a</a>',
    )
  })

  it('retire un attribut de style', () => {
    expect(
      assainirLeTexteRiche(
        '<p style="background:url(javascript:alert(1))">a</p>',
      ),
    ).toBe('<p>a</p>')
  })

  it('retire une feuille de style et son contenu', () => {
    expect(
      assainirLeTexteRiche('<style>p { display: none }</style><p>a</p>'),
    ).toBe('<p>a</p>')
  })
})
