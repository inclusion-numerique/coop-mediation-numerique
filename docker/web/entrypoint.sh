#!/bin/sh
# Optionally open an SSH tunnel to the entrepôt (Dataspace) database before starting the app.
#
# The entrepôt PostgreSQL instance only exposes a PRIVATE endpoint, reachable through MIN's
# bastion. We forward a local port to it so the app can read the cohabiting schemas
# (admin/main/reference/audit) via `ENTREPOT_DATABASE_URL` pointing at localhost.
#
# - No-op when ENTREPOT_BASTION_HOST is unset → environments without entrepôt access start as
#   before, nothing changes for them.
# - Fail-soft: a tunnel that fails to come up NEVER blocks the Coop app (which uses its own
#   DATABASE_URL); only the entrepôt-backed pages (e.g. /tmp) degrade until the tunnel is up.
set -e

if [ -n "${DATABASE_CA}" ]; then
  printf '%s' "${DATABASE_CA}" | base64 -d >/tmp/database-ca.pem
fi

if [ -n "${ENTREPOT_DATABASE_CA}" ]; then
  printf '%s' "${ENTREPOT_DATABASE_CA}" | base64 -d >/tmp/entrepot-ca.pem
fi

if [ -n "${ENTREPOT_BASTION_HOST}" ]; then
  printf '%s' "${ENTREPOT_BASTION_KNOWN_HOSTS}" | base64 -d >/tmp/known_hosts
  key_file="$(mktemp)"
  # ENTREPOT_BASTION_SSH_KEY holds the base64-encoded private key (single line — survives passing
  # through .env, tfvars JSON and the container env); decode it back to a real key file.
  printf '%s' "${ENTREPOT_BASTION_SSH_KEY}" | base64 -d >"${key_file}"
  chmod 600 "${key_file}"

  echo "[entrypoint] opening entrepôt SSH tunnel via ${ENTREPOT_BASTION_USER}@${ENTREPOT_BASTION_HOST}"
  AUTOSSH_GATETIME=0 autossh -M 0 -f -N \
    -o StrictHostKeyChecking=yes \
    -o UserKnownHostsFile=/tmp/known_hosts \
    -o GlobalKnownHostsFile=/dev/null \
    -o ServerAliveInterval=30 \
    -o ServerAliveCountMax=3 \
    -o ExitOnForwardFailure=yes \
    -i "${key_file}" \
    -p "${ENTREPOT_BASTION_PORT:-22}" \
    -L "${ENTREPOT_TUNNEL_PORT:-5433}:${ENTREPOT_DB_HOST}:${ENTREPOT_DB_PORT:-5432}" \
    "${ENTREPOT_BASTION_USER}@${ENTREPOT_BASTION_HOST}" &&
    echo "[entrypoint] autossh tunnel started" ||
    echo "[entrypoint] WARNING: autossh tunnel failed to start — entrepôt pages unavailable"
fi

exec "$@"
