#!/usr/bin/env bash
# Creates a hidden dummy team event for testing price sync approaches.
# The event is hidden so it won't appear on the public booking page.

set -euo pipefail
source "$(dirname "$0")/../.env"

TEAM_ID=241655

curl -s -X POST "https://api.cal.com/v2/teams/${TEAM_ID}/event-types" \
  -H "Authorization: Bearer $CAL_COM_API_KEY" \
  -H "cal-api-version: 2024-06-14" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "TEST - Price Sync Dummy",
    "slug": "test-price-sync-dummy",
    "lengthInMinutes": 15,
    "schedulingType": "collective",
    "hidden": true
  }' | python3 -m json.tool
