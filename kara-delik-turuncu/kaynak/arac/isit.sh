#!/bin/sh
# sh kaynak/arac/isit.sh [girdi.json]: açılış ısıtma listesini yeniden çıkarır (kaynak/veri/isitma.json). Gölgelendirici, hedef ya da ağ düzeni değişince çalıştır, sonra yeniden derle.
cd "$(dirname "$0")/../.."; G=${1:-oyun/gosteri.json}; F=kaynak/veri/isitma.json; echo '[]' > $F; mkdir -p deneme/isit
node kaynak/derle.mjs kaynak/oyun/ana.js deneme/isit/kayit.html | tail -1
node kaynak/arac/kuru.mjs deneme/isit/kayit.html --saniye 62 --her 30 --girdi $G --glslyok --isit $F 2>&1 | grep -E "ısıtma|HATA"
node kaynak/arac/kuru.mjs deneme/isit/kayit.html --saniye 60 --her 30 --bot --glslyok --isit $F 2>&1 | grep -E "ısıtma|HATA"
node kaynak/arac/kuru.mjs deneme/isit/kayit.html --saniye 62 --her 30 --girdi $G --telefon --glslyok --isit $F 2>&1 | grep -E "ısıtma|HATA"
node kaynak/arac/kuru.mjs deneme/isit/kayit.html --saniye 60 --her 30 --bot --telefon --glslyok --isit $F 2>&1 | grep -E "ısıtma|HATA"
