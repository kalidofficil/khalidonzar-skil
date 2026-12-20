#!/bin/bash
# Joins the composited clips into a 9:16 Pinterest video: blurred fill behind, the clip in the middle,
# the title overlay on top. Run comp_video.py first (see README in PINS-VIDEO.md).
set -e; cd "$(dirname "$0")"
OUT=dark-reading-journal-with-me.mp4
ffmpeg -y -loglevel error -i clip1.mp4 -i clip2.mp4 -i pages/overlay.png -filter_complex "
[0:v][1:v]xfade=transition=fade:duration=0.4:offset=4.6,fps=30,split[a][b];
[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=40:3,eq=brightness=-0.12:saturation=0.9[bg];
[b]scale=1080:-2:flags=lanczos[fg];
[bg][fg]overlay=0:(H-h)/2[v];[v][2:v]overlay=0:0,format=yuv420p[o]" -map "[o]" -c:v libx264 -crf 18 -preset slow -movflags +faststart $OUT
ffmpeg -y -loglevel error -ss 2.5 -i $OUT -frames:v 1 -q:v 2 dark-reading-journal-with-me-cover.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT
