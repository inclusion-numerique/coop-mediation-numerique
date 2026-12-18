const estLArgumentDUneMarque = (path) =>
  path.isStringLiteral() &&
  path.listKey === 'arguments' &&
  path.parentPath.isCallExpression() &&
  path.parentPath.get('callee').isMemberExpression() &&
  path.parentPath.get('callee.property').isIdentifier({ name: 'brand' })

export const strykerPlugins = [
  {
    kind: 'Ignore',
    name: 'marques',
    value: {
      shouldIgnore: (path) =>
        estLArgumentDUneMarque(path)
          ? 'La marque d’un modèle n’existe qu’au typage'
          : undefined,
    },
  },
]
