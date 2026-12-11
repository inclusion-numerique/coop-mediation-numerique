export type SectionDeLaFiche =
  | { readonly _tag: 'InformationsGenerales' }
  | { readonly _tag: 'VisibiliteCartographie' }
  | { readonly _tag: 'InformationsPratiques' }
  | { readonly _tag: 'Description' }
  | { readonly _tag: 'ServicesEtAccompagnement' }
  | { readonly _tag: 'ModalitesAccesAuService' }
  | { readonly _tag: 'TypesDePublicsAccueillis' }
