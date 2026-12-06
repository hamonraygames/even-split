#!/bin/sh
set -e
cd "$(dirname "$0")"
node check-levels.js
./build.sh
butler push promo/even-split.zip hamonraygames/even-split:html5
