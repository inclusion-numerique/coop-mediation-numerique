import type { WidgetRdvAccueil } from './widget-rdv'

export type RafraichissementAccueil =
  | { readonly _tag: 'inchange' }
  | {
      readonly _tag: 'rafraichi'
      readonly changements: number
      readonly widget: WidgetRdvAccueil
    }
