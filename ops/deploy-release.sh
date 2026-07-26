#!/usr/bin/env bash
set -Eeuo pipefail

readonly APP_ROOT="/opt/goodjob-crm"
readonly APP_USER="goodjob-crm"
readonly APP_GROUP="goodjob-crm"
readonly SERVICE_NAME="goodjob-crm"
readonly ENV_FILE="/etc/goodjob-crm/goodjob-crm.env"
readonly INCOMING_DIR="/var/lib/globaltw-deploy/incoming"
readonly RELEASES_DIR="$APP_ROOT/releases"
readonly CURRENT_LINK="$APP_ROOT/current"

die() {
  printf 'deploy: %s\n' "$*" >&2
  exit 1
}

[[ $# -eq 3 ]] || die "expected archive, release id, and SHA-256"
archive="$1"
release_id="$2"
expected_checksum="$3"

[[ "$release_id" =~ ^[a-f0-9]{12}-[0-9]+-[0-9]+$ ]] || die "invalid release id"
[[ "$expected_checksum" =~ ^[a-f0-9]{64}$ ]] || die "invalid checksum"
archive="$(readlink -f -- "$archive")"
[[ "$archive" == "$INCOMING_DIR/"* ]] || die "archive is outside the incoming directory"
[[ -f "$archive" ]] || die "archive does not exist"

actual_checksum="$(sha256sum "$archive" | awk '{print $1}')"
[[ "$actual_checksum" == "$expected_checksum" ]] || die "checksum mismatch"

if tar -tzf "$archive" | grep -Eq '(^/|(^|/)\.\.(/|$))'; then
  die "archive contains an unsafe path"
fi

release_dir="$RELEASES_DIR/github-$release_id"
staging_dir="$RELEASES_DIR/.github-$release_id"
[[ ! -e "$release_dir" && ! -e "$staging_dir" ]] || die "release already exists"

previous_release=""
if [[ -L "$CURRENT_LINK" ]]; then
  previous_release="$(readlink -f "$CURRENT_LINK")"
fi

deployment_complete=false
cleanup_on_exit() {
  if [[ "$deployment_complete" != true ]]; then
    rm -rf -- "$staging_dir"
    rm -f -- "$archive"
    if [[ -d "$release_dir" && "$(readlink -f "$CURRENT_LINK" 2>/dev/null || true)" != "$release_dir" ]]; then
      rm -rf -- "$release_dir"
    fi
  fi
}
trap cleanup_on_exit EXIT

install -d -m 0755 "$RELEASES_DIR" "$staging_dir"
tar -xzf "$archive" --no-same-owner --no-same-permissions -C "$staging_dir"
chown -R "$APP_USER:$APP_GROUP" "$staging_dir"

runuser -u "$APP_USER" -- env \
  HOME="/var/lib/$APP_USER" \
  npm ci --omit=dev --no-audit --no-fund --prefix "$staging_dir"

[[ -f "$staging_dir/backend/dist/server.js" ]] || die "backend build is missing"
[[ -f "$staging_dir/backend/dist/migrate-mysql.js" ]] || die "migration build is missing"
[[ -f "$staging_dir/frontend/dist/index.html" ]] || die "frontend build is missing"

database_url="$(sed -n 's/^DATABASE_URL=//p' "$ENV_FILE" | tail -n 1)"
[[ -n "$database_url" ]] || die "DATABASE_URL is missing from the service environment"
runuser -u "$APP_USER" -- env \
  HOME="/var/lib/$APP_USER" \
  DATABASE_URL="$database_url" \
  GLOBALTW_RELEASE_ID="$release_id" \
  node "$staging_dir/backend/dist/migrate-mysql.js"
unset database_url

mv -- "$staging_dir" "$release_dir"
ln -sfn "$ENV_FILE" "$release_dir/.env"
ln -sfn "$release_dir" "$CURRENT_LINK"

if ! systemctl restart "$SERVICE_NAME" || \
   ! timeout 60 bash -c 'until curl -fsS http://127.0.0.1:4188/api/health >/dev/null; do sleep 2; done'; then
  if [[ -n "$previous_release" && -d "$previous_release" ]]; then
    ln -sfn "$previous_release" "$CURRENT_LINK"
    systemctl restart "$SERVICE_NAME" || true
  fi
  die "health check failed; previous release restored"
fi

systemctl reload nginx
rm -f -- "$archive"
deployment_complete=true
trap - EXIT

mapfile -t old_releases < <(
  find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 -type d -name 'github-*' \
    -printf '%T@ %p\n' | sort -rn | tail -n +4 | cut -d' ' -f2-
)
for old_release in "${old_releases[@]}"; do
  [[ "$old_release" != "$(readlink -f "$CURRENT_LINK")" ]] && rm -rf -- "$old_release"
done

printf 'Deployed %s\n' "$release_id"
