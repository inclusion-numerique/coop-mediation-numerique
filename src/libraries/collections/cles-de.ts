export const clesDe = <K extends string>(
  objet: Readonly<Record<K, unknown>>,
): K[] =>
  Object.keys(objet).filter((cle): cle is K => Object.hasOwn(objet, cle))
