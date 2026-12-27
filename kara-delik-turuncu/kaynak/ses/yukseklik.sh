#!/bin/sh
# sh kaynak/ses/yukseklik.sh dosya.wav...  -> bütünleşik LUFS, LRA, gerçek tepe
for f in "$@"; do printf '%s ' "$(basename $f)"; ffmpeg -hide_banner -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | awk '/I:/{i=$2}/LRA:/{l=$2}/Peak:/{p=$2}END{print "I",i,"LUFS  LRA",l,"  TP",p,"dBTP"}'; done
