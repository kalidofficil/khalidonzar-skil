#!/bin/bash
# make_listing_video.sh: the Etsy listing video for Cozy Library Book Tracker (no sound, H.264 MP4).
# 7 listing photos, a slow zoom on each and crossfades between them. 1440 x 1080 (4:3), about 15 s.
#   bash make_listing_video.sh
set -e
cd "$(dirname "$0")"
P=listing-photos
OUT=listing-videos/etsy-listing-video.mp4
SLIDES=(01-cover 02-shelves 04-gallery 03-dashboard 06-tbr 09-night 10-inside)
# Where each zoom heads: centre x, centre y as a fraction of the photo (aims at the main card).
FOCUS=("0.5 0.5" "0.6 0.55" "0.5 0.6" "0.55 0.55" "0.62 0.45" "0.35 0.6" "0.5 0.55")
D=2.6; X=0.5; FPS=30
N=$(awk "BEGIN{print int($D*$FPS)}")
inputs=(); filt=""
for i in "${!SLIDES[@]}"; do
  inputs+=(-loop 1 -t "$D" -i "$P/${SLIDES[$i]}.jpg")
  read fx fy <<< "${FOCUS[$i]}"
  z="1+0.07*on/$N"
  filt+="[$i:v]scale=2880:2160,zoompan=z='$z':x='(iw-iw/zoom)*$fx':y='(ih-ih/zoom)*$fy':d=1:s=1440x1080:fps=$FPS,trim=duration=$D,setpts=PTS-STARTPTS,format=yuv420p[v$i];"
done
prev="v0"; off=0
for i in $(seq 1 $((${#SLIDES[@]}-1))); do
  off=$(awk "BEGIN{print $off+$D-$X}")
  filt+="[$prev][v$i]xfade=transition=fade:duration=$X:offset=$off[x$i];"
  prev="x$i"
done
filt="${filt%;}"
ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "$filt" -map "[$prev]" -an \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
