#!/bin/bash
# syntax of every module, in two seconds, before any render
for f in src/*.js src/scenes/*.js; do cp "$f" /tmp/_c.mjs; node --check /tmp/_c.mjs >/tmp/_c.txt 2>&1 || { echo "$f"; head -5 /tmp/_c.txt; }; done
