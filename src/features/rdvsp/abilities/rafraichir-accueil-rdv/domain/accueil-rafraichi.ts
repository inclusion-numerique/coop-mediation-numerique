export type AccueilRafraichi<Widget> =
  | { readonly _tag: 'inchange' }
  | {
      readonly _tag: 'rafraichi'
      readonly changements: number
      readonly widget: Widget
    }
