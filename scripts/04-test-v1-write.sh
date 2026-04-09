#!/usr/bin/env bash
# Approach 2: PATCH price/currency via v1 API (deprecated but may still work).
# Pass the event ID as argument: ./04-test-v1-write.sh 12345

set -euo pipefail
source "$(dirname "$0")/../.env"

TEAM_ID=241655
EVENT_ID="${1:?Usage: $0 <event-id>}"

echo "=== Writing price 99900 (999 DKK) via v1 API ==="
curl -s -X PATCH "https://api.cal.com/v1/event-types/${EVENT_ID}?apiKey=${CAL_COM_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 99900,
    "currency": "dkk"
  }' | python3 -m json.tool
