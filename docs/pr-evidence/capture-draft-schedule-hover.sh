#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$root"

export NEXT_PUBLIC_COURSE_API_BASE="${NEXT_PUBLIC_COURSE_API_BASE:-https://ntunhs-course.chin0.workers.dev}"

eval_file="$root/docs/pr-evidence/capture-draft-schedule-hover.js"
server="$root/docs/pr-evidence/static-gp-server.mjs"
url="http://localhost:3457/ntunhs-c-plus"
wait='document.querySelector('\''section[aria-label="預排課表"] [aria-label^="查詢週"]'\'') && !document.querySelector('\''section[aria-label="預排課表"] [aria-label^="查詢週"]'\'').classList.contains('\''opacity-60'\'')'

mkdir -p "$root/captures"
before="$root/captures/draft-schedule-hover-before.png"
after="$root/captures/draft-schedule-hover-after.png"

stop_server() {
	local pids
	pids="$(netstat -ano 2>/dev/null | rg ':3457' | rg -o '[0-9]+$' | sort -u || true)"
	for pid in $pids; do
		taskkill //F //PID "$pid" >/dev/null 2>&1 || true
	done
}

capture_for_ref() {
	local git_ref="$1"
	local out_png="$2"

	git checkout "$git_ref" -- components/search/draft-schedule-pane.tsx components/search/course-result-card.tsx
	if [[ "$git_ref" == "origin/main" ]]; then
		rm -f components/icons/plus-icon.tsx
	else
		git checkout "$git_ref" -- components/icons/plus-icon.tsx
	fi

	npm run build >/dev/null

	stop_server
	node "$server" >/dev/null 2>&1 &
	local server_pid=$!
	sleep 4

	moli fetch "$url" --layout -r --timeout-ms 120000 --viewport 1280x900 --wait done --wait-script "$wait" --eval-file "$eval_file" -d screenshot >"$out_png"

	kill "$server_pid" >/dev/null 2>&1 || true
	stop_server
}

capture_for_ref origin/main "$before"
capture_for_ref HEAD "$after"

git checkout HEAD -- components/search/draft-schedule-pane.tsx components/search/course-result-card.tsx components/icons/plus-icon.tsx

printf '%s\n' "before=$before" "after=$after"