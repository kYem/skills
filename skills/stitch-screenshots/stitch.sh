#!/usr/bin/env bash
# Usage: stitch.sh OUT.png "Label=path.png" ["Label=path.png" ...] [-h HEIGHT]
set -euo pipefail
height=900
out="$1"; shift
items=()
while [ $# -gt 0 ]; do
  case "$1" in
    -h) height="$2"; shift 2 ;;
    *) items+=("$1"); shift ;;
  esac
done
[ ${#items[@]} -ge 1 ] || { echo "need at least one Label=path.png" >&2; exit 2; }

font=""
for f in /System/Library/Fonts/Supplemental/Arial\ Bold.ttf /System/Library/Fonts/Supplemental/Arial.ttf \
         /usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; do
  [ -f "$f" ] && { font="$f"; break; }
done

inputs=(); filters=""; labels=""
for i in "${!items[@]}"; do
  label="${items[$i]%%=*}"; path="${items[$i]#*=}"
  [ -f "$path" ] || { echo "missing: $path" >&2; exit 2; }
  inputs+=(-i "$path")
  esc=$(printf '%s' "$label" | sed -e "s/\\\\/\\\\\\\\/g" -e "s/:/\\\\:/g" -e "s/'/\\\\'/g")
  text=""
  [ -n "$font" ] && text=",drawtext=fontfile='$font':text='$esc':fontsize=26:fontcolor=0x1c2433:x=24:y=16"
  filters+="[$i:v]scale=-2:$height,pad=iw+48:ih+80:24:56:color=0xe9e6e1$text[v$i];"
  labels+="[v$i]"
done
n=${#items[@]}
if [ "$n" -gt 1 ]; then
  filters+="${labels}hstack=inputs=$n[out]"
else
  filters+="[v0]null[out]"
fi
ffmpeg -hide_banner -loglevel error -y "${inputs[@]}" -filter_complex "$filters" -map "[out]" -frames:v 1 "$out"
echo "$out"
