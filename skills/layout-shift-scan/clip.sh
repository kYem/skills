#!/bin/bash
# clip.sh <out.mp4> <before.webm> <after.webm> [crop w:h:x:y] [start_s] [dur_s] [slow] [scale]
# Side-by-side BEFORE | AFTER clip, cropped to the region that jumps and slowed down so the shift is visible.
set -euo pipefail
out=$1; before=$2; after=$3; crop=${4:-iw:ih:0:0}; start=${5:-0}; dur=${6:-8}; slow=${7:-2}; scale=${8:-1}
mkdir -p "$(dirname "$out")"
font=""
for f in /System/Library/Fonts/Supplemental/Arial.ttf /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf; do
  [ -f "$f" ] && font=$f && break
done
label() {
  local text=""
  [ -n "$font" ] && text=",drawtext=fontfile=$font:text='$1':x=10:y=9:fontsize=20:fontcolor=white"
  echo "crop=$crop,scale=iw*$scale:-2,setpts=$slow*PTS,pad=iw:ih+36:0:36:color=0x111111$text"
}
ffmpeg -y -loglevel error -ss "$start" -t "$dur" -i "$before" -ss "$start" -t "$dur" -i "$after" \
  -filter_complex "[0:v]$(label BEFORE)[l];[1:v]$(label AFTER)[r];[l][r]hstack=inputs=2:shortest=0,fps=25,format=yuv420p,pad=ceil(iw/2)*2:ceil(ih/2)*2[v]" \
  -map "[v]" -c:v libx264 -crf 23 -movflags +faststart "$out"
echo "$out"
