#!/usr/bin/env bash
# Deletes the dummy test event. Pass the event ID as argument.
# Usage: ./06-delete-dummy-event.sh 12345

set -euo pipefail
source "$(dirname "$0")/../.env"

TEAM_ID=241655
EVENT_ID="${1:?Usage: $0 <event-id>}"

echo "Deleting event ${EVENT_ID}..."
curl -s -X DELETE "https://api.cal.com/v2/teams/${TEAM_ID}/event-types/${EVENT_ID}" \
  -H "Authorization: Bearer $CAL_COM_API_KEY" \
  -H "cal-api-version: 2024-06-14" \
  | python3 -m json.tool
