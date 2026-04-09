#!/usr/bin/env bash
# Approach 1: PATCH metadata.apps.stripe via v2 team endpoint.
# Pass the event ID as argument: ./03-test-v2-metadata-write.sh 12345

set -euo pipefail
source "$(dirname "$0")/../.env"

TEAM_ID=241655
EVENT_ID="${1:?Usage: $0 <event-id>}"

echo "=== Writing price 99900 (999 DKK) via v2 metadata ==="
curl -s -X PATCH "https://api.cal.com/v2/teams/${TEAM_ID}/event-types/${EVENT_ID}" \
  -H "Authorization: Bearer $CAL_COM_API_KEY" \
  -H "cal-api-version: 2024-06-14" \
  -H "Content-Type: application/json" \
  -d '{
    "metadata": {
      "apps": {
        "stripe": {
          "price": 99900,
          "currency": "dkk",
          "enabled": true,
          "paymentOption": "ON_BOOKING"
        }
      }
    }
  }' | python3 -c "
import json,sys
data = json.load(sys.stdin)
print(f\"Status: {data.get('status')}\")
d = data.get('data', {})
print(f\"top-level price: {d.get('price')} {d.get('currency')}\")
stripe = (d.get('metadata') or {}).get('apps', {}).get('stripe', {})
print(f\"stripe price:   {stripe.get('price', '—')} {stripe.get('currency', '—')}\")
"
