# quick syntax check of every source file
cd "$(dirname "$0")"; r=0; for f in src/*.js src/scenes/*.js; do cp "$f" "${TEMP:-/tmp}/_c.mjs"; node --check "${TEMP:-/tmp}/_c.mjs" 2>&1 | head -3 | cut -c1-260 | sed "s#^#$f: #" | grep . && r=1; done; exit $r
