import { controlerLesPages } from '@e2e/support/controle-des-pages'
import { pagesParVisiteur } from '@e2e/support/pages-controlees'

describe('Les pages d’un médiateur restent accessibles', () => {
  controlerLesPages(
    pagesParVisiteur.filter(({ visiteur }) => visiteur === 'mediateur'),
  )
})
