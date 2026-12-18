#!/usr/bin/env bash
set -euo pipefail

JOURNAL="$1"

if ! grep -q '@sentry/nextjs - After Production Compile' "$JOURNAL"; then
  echo "::error::Sentry n'a pas traité ce build : vérifier SENTRY_CI_TOKEN, SENTRY_ORG, SENTRY_PROJECT et SENTRY_URL dans le Secret Manager"
  exit 1
fi

if grep -q 'No source maps found' "$JOURNAL"; then
  echo "::error::Le build n'a produit aucune source map : les erreurs de cette version seraient illisibles dans Sentry"
  exit 1
fi

if ! grep -q 'Successfully uploaded source maps' "$JOURNAL"; then
  echo "::warning::Les source maps n'ont pas été envoyées à Sentry : les erreurs de cette version y seront illisibles"
fi
