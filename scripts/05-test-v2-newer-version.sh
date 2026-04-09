#!/usr/bin/env bash
# Approach 3: Try a newer cal-api-version header that might support price writes.
# Pass the event ID as argument: ./05-test-v2-newer-version.sh 12345

set -euo pipefail
source "$(dirname "$0")/../.env"

TEAM_ID=241655
EVENT_ID="${1:?Usage: $0 <event-id>}"

echo "=== Writing price 99900 via v2 with 2024-08-13 version ==="
curl -s -X PATCH "https://api.cal.com/v2/teams/${TEAM_ID}/event-types/${EVENT_ID}" \
  -H "Authorization: Bearer $CAL_COM_API_KEY" \
  -H "cal-api-version: 2024-08-13" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 99900,
    "currency": "dkk"
  }' | python3 -m json.tool

echo ""
echo "=== Also try with 2024-04-15 version ==="
curl -s -X PATCH "https://api.cal.com/v2/teams/${TEAM_ID}/event-types/${EVENT_ID}" \
  -H "Authorization: Bearer $CAL_COM_API_KEY" \
  -H "cal-api-version: 2024-04-15" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 99900,
    "currency": "dkk"
  }' | python3 -m json.tool
