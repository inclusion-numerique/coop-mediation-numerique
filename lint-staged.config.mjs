export default {
  '*.{js,mjs,cjs,jsx,ts,mts,cts,tsx,css}': [
    'biome check --write --no-errors-on-unmatched --files-ignore-unknown=true',
    () => 'pnpm --silent lint:imports',
  ],
  '*.{md,json,yml,yaml}':
    'biome format --write --no-errors-on-unmatched --files-ignore-unknown=true',
  'docs/decisions/*.md': () => 'pnpm --silent lint:adr',
}
