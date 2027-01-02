#!/usr/bin/env bash
# smoke-image.sh <image>: starts the image the way the server does and checks what it answers.
set -euo pipefail

image=${1:?usage: smoke-image.sh <image>}
cd "$(dirname "$0")/.."

container=$(docker run -d --init --platform linux/amd64 --memory 512m --cap-drop ALL \
  --security-opt no-new-privileges:true -p 127.0.0.1::3000 "$image")
trap 'docker rm -f "$container" >/dev/null' EXIT
base="http://$(docker port "$container" 3000/tcp)"

failed=0
# check <expected> <actual> <what>
check() {
  if [[ "$2" == "$1" ]]; then echo "ok    $3"; else echo "FAIL  $3: expected '$1', got '$2'"; failed=1; fi
}
status() { curl -s -m 20 -o /dev/null -w '%{http_code}' "$base$1" || true; }

for _ in {1..60}; do
  [[ "$(status /api/health)" == 200 ]] && break
  sleep 0.5
done
check 200 "$(status /api/health)" /api/health
check node "$(docker exec "$container" id -un)" 'runs as node'

for page in en:/ fr:/fr de:/de es:/es; do
  path=${page#*:}
  check 200 "$(status "$path")" "$path"
  lang=$(curl -s -m 20 "$base$path" | grep -oE '<html lang="[a-z]+"' | head -n 1 || true)
  check "<html lang=\"${page%%:*}\"" "$lang" "$path language"
done

# What a standalone build loses first: highlighted code, public files, CSS, resized images.
check 200 "$(status /posts/building-modern-blog)" 'post with code blocks'
check 200 "$(status /images/profile.jpg)" 'public file'
css=$(curl -s -m 20 "$base/" | grep -oE '/_next/static/[^"]+\.css' | head -n 1 || true)
check 200 "$(status "${css:-/no-css-found.css}")" stylesheet
check 200 "$(status '/_next/image?url=%2Fimages%2Fprofile.jpg&w=256&q=75')" 'resized image'

# Behind the proxy, a redirect must not leak the container's own address.
location=$(curl -s -m 20 -o /dev/null -w '%header{location}' -H 'Host: www.alienard.fr' \
  -H 'X-Forwarded-Host: www.alienard.fr' -H 'X-Forwarded-Proto: https' "$base/en" || true)
check / "${location#https://www.alienard.fr}" '/en redirect'

for prefix in '' /fr /de /es; do
  check 200 "$(status "$prefix/mentions-legales")" "$prefix/mentions-legales"
  check 308 "$(status "$prefix/legal")" "$prefix/legal redirect"
done

drafts=$(sed -nE "s/.*\{id: '([^']+)'.*draft: true.*/\1/p" lib/registry.ts)
[[ -n "$drafts" ]] || { echo 'FAIL  no draft post found in lib/registry.ts'; failed=1; }
for id in $drafts; do
  for prefix in '' /fr /de /es; do
    check 404 "$(status "$prefix/posts/$id")" "$prefix/posts/$id"
  done
done

if ((failed)); then docker logs --tail 50 "$container"; fi
exit "$failed"
