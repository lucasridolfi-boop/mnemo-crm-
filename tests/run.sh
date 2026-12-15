#!/bin/bash
# Runs every browser suite (smoke, feature tests, audits, i18n) against ../index.html. Needs: npm i (axe-core) once.
cd "$(dirname "$0")"; [ -d node_modules/axe-core ] || npm i --silent >/dev/null 2>&1; [ -f fixtures/buyers.xlsx ] || python3 fixtures/make.py
P=0; F=0
for f in smoke.js test-*.js audit*.js i18n.js; do out=$(timeout 300 node $f 2>&1); p=$(grep -c '^PASS' <<<"$out"); x=$(grep -cE '^FAIL|Error:|triggerUncaughtException|TimeoutError' <<<"$out"); P=$((P+p)); F=$((F+x)); printf '%-14s %4d pass %d fail\n' "$f" "$p" "$x"; [ $x -gt 0 ] && grep -E '^FAIL|Error' <<<"$out" | head -5; done
echo "TOTAL pass=$P fail=$F"
