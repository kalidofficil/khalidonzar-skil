#!/bin/bash
# 13 s listing video: slow zoom over 6 listing photos with crossfades. Run after make_photos.mjs.
set -e
cd "$(dirname "$0")"
P=listing-photos; F=(L1-luxury-marble 03-full-review L2-luxury-noir 06b-challenges L3-luxury-linen 08-night-tablet)
IN=(); FL=""; D=2.6; X=0.5
for i in "${!F[@]}"; do
  IN+=(-i "$P/${F[$i]}.jpg")
  FL+="[$i:v]scale=2880:2160,zoompan=z='1+0.0009*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$(python3 -c "print(int($D*30))"):s=1440x1080:fps=30,setsar=1[v$i];"
done
CH="[v0]"; OFF=0
for i in 1 2 3 4 5; do OFF=$(python3 -c "print(round($i*($D-$X),2))"); FL+="$CH[v$i]xfade=transition=fade:duration=$X:offset=$OFF[x$i];"; CH="[x$i]"; done
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "${FL%;}" -map "$CH" -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart listing-video/book-review-journal.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 listing-video/book-review-journal.mp4
