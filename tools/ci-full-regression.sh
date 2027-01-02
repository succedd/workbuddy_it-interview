#!/usr/bin/env bash
# Local deterministic tests only. Deliberately not required for every release;
# use the manual verify-only workflow (or later an explicitly enabled scheduler).
set -euo pipefail
export ITI_QA_DIST=1
unset CASES BASELINE_J
: "${CHROMIUM_BIN:?Chromium executable must be configured by the workflow}"
export CHROMIUM="${CHROMIUM_BIN}"
python tools/recent-updates-browser-test.py
python tools/study-center-browser.py
python tools/theme-browser-test.py
python tools/weak-sync-browser.py
python tools/account-body-sync-browser.py
if ! command -v ffprobe >/dev/null; then
  echo 'Full recorder validation requires ffprobe; no partial success is claimed.' >&2
  exit 1
fi
python tools/screen-recorder-upgrade-test.py

# Browser Back, isolated recorder-to-directory navigation and unsaved-work prompts.
python tools/recorder-return-browser.py

# Optional modules use the real tool directory and must never load on the homepage.
python tools/local-toolbox-browser.py

# Interview cold-start, degraded recovery, and read-only preview.
python tools/interview-startup-browser.py

# All authored causal paths, chapter readers, branch links, state and responsive accessibility.
python tools/tutorial-flow-browser.py
