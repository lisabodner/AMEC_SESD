#!/bin/bash
# Baut alles und druckt die Probetests als PDF (Google Chrome headless)
cd "$(dirname "$0")" && python3 make_tests.py && python3 make_tests2.py && python3 build.py >/dev/null
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; mkdir -p ../Probetests
for f in tests/build/*.html; do n=$(basename "$f" .html)
  "$CH" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=4000 --print-to-pdf="../Probetests/$n.pdf" "file://$PWD/$f" 2>/dev/null; done
