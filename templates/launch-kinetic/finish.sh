#!/bin/bash
# finish.sh NAME : mux renders/NAME-video.mp4 + audio/mix.wav at -14 LUFS / <= -1 dBTP
#                  -> renders/NAME.mp4, then run the checks.
set -e
cd "$(dirname "$0")"
N=$1; IN=renders/$N-video.mp4; OUT=renders/$N.mp4
J=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
read ii itp ilra ith off <<< "$(echo "$J" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")"
ffmpeg -hide_banner -loglevel error -y -i "$IN" -i audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$ii:measured_TP=$itp:measured_LRA=$ilra:measured_thresh=$ith:offset=$off:linear=true" \
  -t 36 -movflags +faststart "$OUT"
echo "== $OUT"
ffprobe -v error -show_entries format=duration -show_entries stream=codec_type,duration,nb_frames,r_frame_rate -of compact "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):"
echo "-- blackdetect (d=0.03)"; ffmpeg -hide_banner -i "$OUT" -vf blackdetect=d=0.03:pix_th=0.05 -an -f null - 2>&1 | grep -c black_start || true
echo "-- freezedetect (n=0.002 d=0.25)"; ffmpeg -hide_banner -i "$OUT" -vf freezedetect=n=0.002:d=0.25 -an -f null - 2>&1 | grep -E "freeze_(start|duration)" || echo none
echo "-- silencedetect (-45 dB, 0.2 s)"; ffmpeg -hide_banner -i "$OUT" -af silencedetect=n=-45dB:d=0.2 -vn -f null - 2>&1 | grep -E "silence_(start|end)" || echo none
