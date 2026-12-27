#!/bin/sh
# sh kaynak/arac/foto.sh <ad> <liste.json> : listeyi derler, robotla kaydeder, her görünüşün karesini ve kolajını deneme/yokla/foto-<ad>/ içine koyar
set -e; cd "$(dirname "$0")/../.."; ad=$1; cp "$2" deneme/yokla/foto.json; node kaynak/derle.mjs kaynak/deneme/foto.js deneme/foto-$ad.html
sure=$(python3 -c "import json;L=json.load(open('$2'));print(sum(o.get('sure',1.5) for o in L)+.4)")
node arac/test.mjs --sayfa deneme/foto-$ad.html --sure $sure --ad foto-$ad > deneme/yokla/foto-$ad.txt 2>&1 || true
python3 kaynak/arac/foto.py "$ad" "$2" $3
