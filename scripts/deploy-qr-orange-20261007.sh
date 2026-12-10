#!/usr/bin/env bash
set -euo pipefail

release=/home/revive/preview-releases/20261007-qr
source_dir="$release/source"
base_compose=/var/www/revive-web/deploy/nuxt/docker-compose.yml
old_preview_override="$release/preview-20261007-qr-redesign.compose.override.yml"
new_preview_override="$release/preview-qr-orange-20261007.compose.override.yml"
preview_image=revive-web:preview-20261007-qr-orange
production_image=revive-web:production-20261007-qr-orange
old_preview_image=revive-web:preview-20261007-qr-redesign
old_production_image=revive-web:production-20261007-qr-redesign
env_file=''

cleanup() {
  if [[ -n "$env_file" ]]; then rm -f -- "$env_file"; fi
}
trap cleanup EXIT

[[ "$(docker inspect revive-web --format '{{.Config.Image}}')" == "$old_preview_image" ]] || {
  echo 'Preview image changed; stop and inspect before deploying.' >&2
  exit 1
}
[[ "$(docker inspect revive-web-production --format '{{.Config.Image}}')" == "$old_production_image" ]] || {
  echo 'Production image changed; stop and inspect before deploying.' >&2
  exit 1
}
[[ -s "$new_preview_override" && -s "$source_dir/app/pages/qr.vue" ]] || exit 1
grep -Fq 'BrandText :text="displayTitle"' "$source_dir/app/pages/qr.vue" || exit 1

cd "$source_dir"
docker build -t "$preview_image" \
  --build-arg NUXT_PUBLIC_SITE_URL=https://preview.revive.su \
  -f Dockerfile .
if ! docker compose -f "$base_compose" -f "$new_preview_override" \
  up -d --no-build --no-deps nuxt; then
  docker compose -f "$base_compose" -f "$old_preview_override" \
    up -d --no-build --no-deps nuxt
  echo 'Preview start failed; previous image restored. Production unchanged.' >&2
  exit 1
fi

preview_ok=0
for _ in $(seq 1 24); do
  status=$(docker inspect revive-web --format '{{.State.Health.Status}}' 2>/dev/null || true)
  running=$(docker inspect revive-web --format '{{.Config.Image}}' 2>/dev/null || true)
  if [[ "$status" == healthy && "$running" == "$preview_image" ]] &&
     curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3000/qr; then
    preview_ok=1
    break
  fi
  sleep 5
done
if [[ "$preview_ok" != 1 ]]; then
  docker compose -f "$base_compose" -f "$old_preview_override" \
    up -d --no-build --no-deps nuxt
  echo 'Preview check failed; previous image restored. Production unchanged.' >&2
  exit 1
fi
echo 'PREVIEW_OK'

docker build -t "$production_image" \
  --build-arg NUXT_PUBLIC_SITE_URL=https://revive.su \
  -f Dockerfile .

env_file=$(mktemp "$release/production-env-XXXXXXXX")
chmod 600 "$env_file"
docker inspect revive-web-production --format '{{range .Config.Env}}{{println .}}{{end}}' |
  grep -E '^(NUXT_|DIRECTUS_|POSTGRES_|PORT=|NITRO_|HOST=|NODE_ENV=|UPLOADS_DIR=)' \
    > "$env_file"
[[ -s "$env_file" ]] || exit 1

docker stop revive-web-production
docker rm revive-web-production
if ! docker run -d --name revive-web-production --network host \
  --restart unless-stopped --env-file "$env_file" "$production_image"; then
  docker run -d --name revive-web-production --network host \
    --restart unless-stopped --env-file "$env_file" "$old_production_image"
  echo 'New production container failed to start; previous image restored.' >&2
  exit 1
fi

production_ok=0
for _ in $(seq 1 24); do
  if curl -fsS --max-time 5 -o /dev/null http://127.0.0.1:3010/qr; then
    production_ok=1
    break
  fi
  sleep 5
done
if [[ "$production_ok" != 1 ]]; then
  docker stop revive-web-production || true
  docker rm revive-web-production || true
  docker run -d --name revive-web-production --network host \
    --restart unless-stopped --env-file "$env_file" "$old_production_image"
  echo 'Production QR check failed; previous image restored.' >&2
  exit 1
fi

echo 'PRODUCTION_OK'
docker inspect revive-web-production --format '{{.Config.Image}} {{.State.Status}}'
