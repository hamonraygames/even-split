#!/bin/sh
set -e
cd "$(dirname "$0")"
mkdir -p promo
rm -f promo/even-split.zip
zip -qr promo/even-split.zip index.html menu.css *.js i18n fonts -x check-levels.js difficulty.js i18n/keys.js '*.DS_Store'
