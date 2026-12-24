#!/bin/sh
# Build the pack in a temporary copy, fix one translation the way a contributor does,
# and assemble the folder Orca installs. Exits non-zero on the first failure.
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/../../.." && pwd -P)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp -R "$root/tools" "$root/sources" "$root/locales" "$root/orca-plugin.json" "$work/"
cd "$work"

build() {
  python3 tools/merge-drafts.py >/dev/null
  node tools/build-pack.mjs >/dev/null
  python3 tools/unify-terms.py >/dev/null
  node tools/build-pack.mjs
}

build
cmp locales/vi.json "$root/locales/vi.json"
echo "ok  the build reproduces locales/vi.json"
node tools/check-pack.mjs >/dev/null
node tools/check-review.mjs >/dev/null
echo "ok  the catalog passes Orca's rules and the review rules"

node -e '
  const fs = require("fs"), file = "tools/overrides.json"
  const overrides = JSON.parse(fs.readFileSync(file, "utf8"))
  overrides["auto.App.caea5b51b9"] = "Mở lại ngay"
  fs.writeFileSync(file, JSON.stringify(overrides))'
build >/dev/null
node -e '
  const got = require("./locales/vi.json").auto.App.caea5b51b9
  if (got !== "Mở lại ngay") throw new Error(`override not applied: ${got}`)'
echo "ok  an override reaches the built catalog"

mkdir -p pack/locales
cp orca-plugin.json pack/
cp "$root/locales/vi.json" pack/locales/
node -e '
  const manifest = require("./pack/orca-plugin.json")
  for (const { path } of manifest.contributes.languagePacks) require(`./pack/${path}`)
  console.log(`ok  plugin folder for ${manifest.name} ${manifest.version} is complete`)'
