#!/bin/sh
# sh website/build.sh [FOLDER]: puts the whole site, with its part downloads, in FOLDER (_site if none is given)
set -e
cd "$(dirname "$0")/.."; out=${1:-_site}
mkdir -p "$out/models"
for f in website/*; do case $f in */README.md|*/build.sh|*/offline.py) ;; *) cp -R "$f" "$out/" ;; esac; done
cp downloads/*.zip "$out/models/"
for f in drafts/downloads/*-draft.zip; do cp "$f" "$out/models/$(basename "$f" -draft.zip).zip"; done
echo "Built $out"
