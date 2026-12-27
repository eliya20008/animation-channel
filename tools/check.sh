#!/usr/bin/env bash
# Fails if the finished video is not a complete vertical video with sound.
set -euo pipefail
f="$1"; min="${2:-20}"; max="${3:-180}"
IFS=, read -r w h < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$f")
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
[ "$w" = 1080 ] && [ "$h" = 1920 ] || { echo "wrong size ${w}x${h}"; exit 1; }
awk -v d="$d" -v a="$min" -v b="$max" 'BEGIN{exit !(d>=a&&d<=b)}' || { echo "wrong length $d"; exit 1; }
v=$(ffmpeg -hide_banner -i "$f" -map 0:a:0 -af volumedetect -f null - 2>&1 | sed -n 's/.*mean_volume: \(.*\) dB/\1/p')
[ -n "$v" ] && awk -v v="$v" 'BEGIN{exit !(v>-35)}' || { echo "sound missing or too quiet"; exit 1; }
black=$(ffmpeg -hide_banner -i "$f" -an -vf blackdetect=d=2.5:pix_th=0.05 -f null - 2>&1 | grep -c black_start || true)
[ "$black" = 0 ] || { echo "long black section"; exit 1; }
echo "ok ${w}x${h} ${d}s mean ${v}dB"
