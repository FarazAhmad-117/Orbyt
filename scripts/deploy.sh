#!/usr/bin/env bash
# Runs ON the server as the SSH user (root here); deploy.yml streams it over SSH.
# Needs in the environment: GHCR_USER, GHCR_TOKEN (short-lived, from the workflow), ORBYT_TAG (the commit sha).
# Rollback: run this with an older ORBYT_TAG, e.g.
#   ORBYT_TAG=<old sha> docker compose -f docker-compose.prod.yml up -d --wait
# shortcut: no automatic rollback if the new version fails its health check; add one when it hurts.
set -euo pipefail

cd /home/faraz/orbyt
trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT

git fetch --quiet origin main
git merge --ff-only origin/main # compose file and scripts; .env is untracked and untouched

echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
export ORBYT_TAG
COMPOSE="docker compose -f docker-compose.prod.yml"
$COMPOSE pull
$COMPOSE up -d --remove-orphans --wait # waits for api and postgres health, so migrations have run

set -a && . ./.env && set +a # for WEB_PORT
curl -fsS -o /dev/null "http://127.0.0.1:${WEB_PORT:-3100}/"
docker image prune -f >/dev/null
echo "Deployed ${ORBYT_TAG}"
