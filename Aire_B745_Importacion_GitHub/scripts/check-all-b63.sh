#!/bin/sh
set -eu
for f in check-aire check-v5 check-v6 check-v7 check-v8 check-v81 check-v82 check-b1 check-b2 check-b2-mcp check-b2-validation check-b3 check-b3-validation check-b4 check-b4-validation check-b5 check-b5-validation check-b61 check-b61-validation check-b62 check-b62-validation check-b63a; do
 echo "--- $f ---"
 node "scripts/$f.mjs"
done
