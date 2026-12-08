#!/usr/bin/env bash
set -euo pipefail

: "${GITHUB_REPOSITORY:?Missing repository}"
: "${GITHUB_RUN_ID:?Missing run ID}"
: "${PAGES_ARTIFACT_NAME:?Missing artifact name}"
: "${PAGES_ARTIFACT_ID:?Missing upload artifact ID}"

# Upload completion can precede visibility in the endpoint deploy-pages uses.
# Require this exact artifact, not a previous attempt's artifact or an expired one.
endpoint="repos/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/artifacts"
for attempt in 1 2 3 4 5 6; do
  if ids=$(gh api --method GET "$endpoint" -f "name=$PAGES_ARTIFACT_NAME" \
    --jq 'if .total_count == 1 and .artifacts[0].expired == false then .artifacts[0].id else empty end') &&
    [[ "$ids" == "$PAGES_ARTIFACT_ID" ]]; then
    exit 0
  fi
  if (( attempt < 6 )); then sleep 5; fi
done
printf 'Pages did not list exactly the artifact %s (%s) from this attempt.\n' \
  "$PAGES_ARTIFACT_NAME" "$PAGES_ARTIFACT_ID" >&2
exit 1
