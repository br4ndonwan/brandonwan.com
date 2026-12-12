#!/bin/bash
# Sends the three case studies to Figma (taiy00ng › Page 4). Links work once and expire about an hour after they were made.
cd "$(dirname "$0")"
send() { printf "%-10s " "$1"; curl -sf -X POST "$2" -H "Content-Type: text/html" --data-binary @"$1.html" >/dev/null && echo "sent" || echo "failed (link may have expired, ask Claude for new ones)"; }
send refinery "https://mcp.figma.com/mcp/html_to_figma/76598444-5e9a-4af2-8c20-cdf4538b3c76/submit?promptId=8c1e7b52-4f0a-4d6e-9b31-2a5f7c9e1d08"
send tcs      "https://mcp.figma.com/mcp/html_to_figma/86a5fa80-4ba3-4658-a5f2-9dd11826d112/submit?promptId=8c1e7b52-4f0a-4d6e-9b31-2a5f7c9e1d08"
send mec      "https://mcp.figma.com/mcp/html_to_figma/394905e8-3b8c-4b57-bf6d-e88b1e39e1e7/submit?promptId=8c1e7b52-4f0a-4d6e-9b31-2a5f7c9e1d08"
