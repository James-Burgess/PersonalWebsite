#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
V6_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO_DIR="$(cd "$V6_DIR/.." && pwd)"
DIST_DIR="$V6_DIR/dist"

echo "Verifying v6 build artifacts in $DIST_DIR..."

# 1. Zero .js assets in dist/
JS_FILES="$(find "$DIST_DIR" -type f -name '*.js')"
if [ -n "$JS_FILES" ]; then
  echo "FAIL: Found unexpected .js files in dist/:"
  echo "$JS_FILES"
  exit 1
fi
echo "PASS: 0 .js assets in dist/"

# 2. dist/index.html gzipped size < 14336 bytes (14 KB)
GZIP_BYTES="$(gzip -c "$DIST_DIR/index.html" | wc -c | tr -d ' ')"
if [ "$GZIP_BYTES" -ge 14336 ]; then
  echo "FAIL: dist/index.html gzipped size is ${GZIP_BYTES} bytes (must be < 14336)"
  exit 1
fi
echo "PASS: dist/index.html gzipped size is ${GZIP_BYTES} bytes (< 14336)"

# 3. 4-way polyglot execution checks on dist/index.html
SH_OUT="$(sh "$DIST_DIR/index.html")"
[ -n "$SH_OUT" ] || { echo "FAIL: sh dist/index.html produced empty output"; exit 1; }
echo "PASS: sh dist/index.html exited 0"

BASH_OUT="$(bash "$DIST_DIR/index.html")"
[ -n "$BASH_OUT" ] || { echo "FAIL: bash dist/index.html produced empty output"; exit 1; }
echo "PASS: bash dist/index.html exited 0"

PY_OUT="$(python3 "$DIST_DIR/index.html")"
[ -n "$PY_OUT" ] || { echo "FAIL: python3 dist/index.html produced empty output"; exit 1; }
echo "PASS: python3 dist/index.html exited 0"

NODE_OUT="$(node "$DIST_DIR/index.html")"
[ -n "$NODE_OUT" ] || { echo "FAIL: node dist/index.html produced empty output"; exit 1; }
echo "PASS: node dist/index.html exited 0"

# 4. resume.json validity
if command -v jq >/dev/null 2>&1; then
  jq empty "$DIST_DIR/resume.json"
else
  node -e "JSON.parse(require('node:fs').readFileSync(process.argv[1], 'utf8'))" "$DIST_DIR/resume.json"
fi
echo "PASS: dist/resume.json is valid JSON"

# 5. ansi.txt max visible line width < 80 cols
node -e '
  const fs = require("node:fs");
  const raw = fs.readFileSync(process.argv[1], "utf8");
  const lines = raw.split("\n");
  let max = 0;
  for (let i = 0; i < lines.length; i++) {
    const clean = lines[i]
      .replace(/\x1b\]8;;[^\x1b]*\x1b\\/g, "")
      .replace(/\x1b\[[0-9;]*m/g, "");
    if (clean.length >= 80) {
      console.error(`FAIL: ansi.txt line ${i + 1} has ${clean.length} visible cols (>= 80): ${clean}`);
      process.exit(1);
    }
    if (clean.length > max) max = clean.length;
  }
  console.log(`PASS: dist/ansi.txt max visible width is ${max} cols (< 80)`);
' "$DIST_DIR/ansi.txt"

# 6. Hard content exclusions across dist/ and server/src/
if grep -rniE "wildbook|co-founder|open to work|available for contract" "$DIST_DIR" "$REPO_DIR/server/src"; then
  echo "FAIL: Forbidden phrase detected in dist/ or server/src/"
  exit 1
fi
echo "PASS: 0 forbidden content matches in dist/ and server/src/"

echo "All v6 verification checks passed."
