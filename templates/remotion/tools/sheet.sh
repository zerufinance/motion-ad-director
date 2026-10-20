#!/bin/bash
# Contact sheets and cut list for one reference video.
# Usage: ./sheet.sh <video.mp4> <name> <out_dir>
# Grab the video at 720p max (yt-dlp -f "bv*[height<=720]"), delete it after.
set -euo pipefail
f=$1; n=$2; out=$3; mkdir -p "$out"
ffmpeg -v error -y -t 3 -i "$f" -vf "fps=4,scale=320:-2,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=14:fontcolor=red:box=1,tile=4x3" -frames:v 1 "$out/$n-open.jpg"
ffmpeg -v error -y -i "$f" -vf "fps=1/2,scale=256:-2,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=12:fontcolor=red:box=1,tile=6x10" -frames:v 1 "$out/$n-all.jpg"
# Hard cuts at scene threshold 0.35. Misses designed transitions (morphs, word swaps).
ffmpeg -v error -i "$f" -vf "select='gt(scene,0.35)',showinfo" -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$out/$n-cuts.txt"
echo "$n: $(wc -l < "$out/$n-cuts.txt") cuts"
