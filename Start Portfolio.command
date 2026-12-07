#!/bin/bash
# Double-click to run the portfolio on this Mac and open it in the browser.
cd "$(dirname "$0")"
PAGE="http://localhost:3000/${1:-writing-polar-express}"
if lsof -i :3000 -sTCP:LISTEN >/dev/null 2>&1; then
  open "$PAGE"
  exit 0
fi
( sleep 8; open "$PAGE" ) &
npm run dev
