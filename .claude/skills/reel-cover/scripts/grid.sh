#!/bin/bash
# Build an Instagram 3-column grid preview (3:4 crops) of every cover.
# Usage: grid.sh <covers-dir>  -> <covers-dir>/work/grid.jpg
set -e
cd "$1/out"
files=($(ls [0-9]*-*.png | sort -n))
n=${#files[@]}; rows=$(( (n + 2) / 3 )); total=$(( rows * 3 ))
ins=(); fc=""
for ((i=0; i<total; i++)); do
  if (( i < n )); then ins+=(-i "${files[$i]}"); else ins+=(-f lavfi -i color=white:s=1080x1920); fi
  fc+="[$i]crop=1080:1440:0:240,scale=240:320[v$i];"
done
for ((r=0; r<rows; r++)); do fc+="[v$((r*3))][v$((r*3+1))][v$((r*3+2))]hstack=3[r$r];"; done
for ((r=0; r<rows; r++)); do fc+="[r$r]"; done
fc+="vstack=$rows"
mkdir -p ../work
ffmpeg -v error -y "${ins[@]}" -filter_complex "$fc" -frames:v 1 ../work/grid.jpg
echo "grid: $1/work/grid.jpg ($n covers)"
