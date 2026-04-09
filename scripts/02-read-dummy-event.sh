#!/usr/bin/env bash
# Reads the dummy event to check its current price and metadata state.
# Pass the event ID as argument: ./02-read-dummy-event.sh 12345

set -euo pipefail
source "$(dirname "$0")/../.env"

TEAM_ID=241655
EVENT_ID="${1:?Usage: $0 <event-id>}"

curl -s "https://api.cal.com/v2/teams/${TEAM_ID}/event-types/${EVENT_ID}" \
  -H "Authorization: Bearer $CAL_COM_API_KEY" \
  -H "cal-api-version: 2024-06-14" \
  | python3 -c "
import json,sys
data = json.load(sys.stdin)['data']
print(f\"slug:           {data['slug']}\")
print(f\"top-level price: {data['price']} {data['currency']}\")
stripe = (data.get('metadata') or {}).get('apps', {}).get('stripe', {})
print(f\"stripe price:   {stripe.get('price', '—')} {stripe.get('currency', '—')}\")
print(f\"stripe enabled: {stripe.get('enabled', '—')}\")
print()
print('Full metadata:')
print(json.dumps(data.get('metadata'), indent=2))
"
