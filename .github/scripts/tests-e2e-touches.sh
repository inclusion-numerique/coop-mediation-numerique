#!/usr/bin/env bash
set -euo pipefail

base="$(git merge-base origin/main HEAD)"
modifies="$(git diff --name-only --diff-filter=AMR "$base" -- e2e src)"

if [ -z "$modifies" ]; then
  exit 0
fi

motif="^($(printf '%s\n' "$modifies" | sed 's/[][().^$*+?{}|\\]/\\&/g' | paste -sd '|'))$"

pnpm --silent exec depcruise e2e src/app \
  --no-config \
  --ts-config tsconfig.json \
  --ts-pre-compilation-deps \
  --do-not-follow node_modules \
  --reaches "$motif" \
  --output-type json |
  jq --raw-output '[.modules[].source | select(test("^e2e/[^/]+[.]e2e[.]ts$|^src/app/.*/(page|route)[.]test[.]ts$"))] | join(",")'
