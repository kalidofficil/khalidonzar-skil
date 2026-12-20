#!/bin/bash
# Etsy listing video for the Reading Journal Dark Edition: ~16 s, 1440x1080, no sound. A slow zoom over 10 of the
# listing photos (listing-photos-dark/, made from the real pages), joined with crossfades.
set -e
cd "$(dirname "$0")"
P=listing-photos-dark
FILES=(19-cover-real 20-real-bed-review 10-colours 03-bookshelf 04-review 21-real-desk-moodboard 05-moodboard 22-real-window-night 14-covers 09-challenges)
D=2.0; X=0.4; FPS=30
IN=(); FIL=""
for i in "${!FILES[@]}"; do
  IN+=(-i "$P/${FILES[$i]}.jpg")
  FIL+="[$i:v]scale=2880:2160,zoompan=z='min(zoom+0.0009,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$((${D%.*}*FPS)):s=1440x1080:fps=$FPS,format=yuv420p,setsar=1[v$i];"
done
prev="v0"; off=0
for ((i=1;i<${#FILES[@]};i++)); do
  off=$(python3 -c "print(round($D*$i - $X*$i, 2))")
  FIL+="[$prev][v$i]xfade=transition=fade:duration=$X:offset=$off[x$i];"; prev="x$i"
done
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "${FIL%;}" -map "[$prev]" -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart listing-video/etsy-listing-video-dark.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 listing-video/etsy-listing-video-dark.mp4
