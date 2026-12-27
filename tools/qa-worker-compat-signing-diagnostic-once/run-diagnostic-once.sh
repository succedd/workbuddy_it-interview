#!/usr/bin/env bash
# For the separately authorized, exact official QA push only.
# The Cloudflare preview host and actual QA parent are bound by the future approved workflow.
set -euo pipefail
host="${1:-}"
expected_before="${EXPECTED_QA_PARENT_SHA:-}"
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if [[ "${GITHUB_ACTIONS:-}" != true || "${GITHUB_REPOSITORY:-}" != succedd/workbuddy_it-interview || "${GITHUB_REF:-}" != refs/heads/qa/iti-l-admin-ai-preflight-20261227 || "${GITHUB_EVENT_NAME:-}" != push || "${GITHUB_RUN_ATTEMPT:-}" != 1 || ! "$host" =~ ^[0-9a-f]{8}-it-interview-stats\.iti-interview\.workers\.dev$ || ! "$expected_before" =~ ^[0-9a-f]{40}$ ]]; then echo '{"diagnostic":"event_or_host_guard","ok":false,"requests":0}';exit 1;fi
if ! node -e 'const fs=require("node:fs");try{const e=JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH,"utf8"));if(e.repository?.full_name!=="succedd/workbuddy_it-interview"||e.ref!=="refs/heads/qa/iti-l-admin-ai-preflight-20261227"||e.before!==process.env.EXPECTED_QA_PARENT_SHA||e.after!==process.env.GITHUB_SHA||e.head_commit?.id!==process.env.GITHUB_SHA||e.head_commit?.message!=="qa: one isolated worker compatibility diagnostic 20261227-a1c8a3d2"||!Array.isArray(e.commits)||e.commits.length!==1||e.commits[0]?.id!==process.env.GITHUB_SHA)process.exit(1);}catch(_){process.exit(1);}' ; then echo '{"diagnostic":"event_commit_guard","ok":false,"requests":0}';exit 1;fi
url="https://$host/__iti_k_diagnostic_a1c8a3d25c4f0c651914fd92c950211d"
latest_start=1798380270000 # 2026-12-27 14:04:30 UTC (reserve 30 seconds)
now="$(date -u +%s%3N)"
if [[ ! "$now" =~ ^[0-9]{13}$ ]] || (( now >= latest_start ));then echo '{"diagnostic":"expired_or_clock_invalid","ok":false,"requests":0}';exit 1;fi
tmp="$(mktemp -d)";trap 'rm -rf -- "$tmp"' EXIT
rc=0
# One attempt only. No redirect, retry, credentials, raw body output, or alternate destination.
http="$(curl -q --request GET --proto '=https' --http1.1 --tlsv1.2 --max-redirs 0 --retry 0 --connect-timeout 5 --max-time 12 --max-filesize 2048 --silent --header 'Accept: application/json' --header 'User-Agent: IT-Zhihui-QA-DiagnosticOnce/1.0' --header 'Authorization:' --header 'Cookie:' --header 'Proxy-Authorization:' --output "$tmp/diagnostic.json" --write-out '%{http_code}' "$url")" || rc=$?
[[ "$http" =~ ^[0-9]{3}$ ]] || http=000
if (( rc != 0 ));then printf '{"diagnostic":"transport_failed","curlExit":%d,"http":%d,"ok":false,"requests":1}\n' "$rc" "$((10#$http))";exit 1;fi
# Non-200 equally reported through strict whitelist. Unknown body NEVER appears.
node "$root/classify-public-diagnostic.mjs" "$http" "$tmp/diagnostic.json" "$host"
