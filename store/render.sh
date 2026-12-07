#!/bin/sh
# Renders store/src/*.html to store/*.png with headless Chrome. Run from Git Bash: sh store/render.sh
set -e
cd "$(dirname "$0")"
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
render() { # name width height
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size="$2,$3" --screenshot="$(cygpath -m "$PWD/$1.png")" "file:///$(cygpath -m "$PWD/src/$1.html")" 2>/dev/null
}
for s in 1-warning 2-redacted 3-custom 4-features; do render "$s" 1280 800; done
render promo-small 440 280
ls -1 *.png
