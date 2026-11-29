#!/bin/bash
# Turns build/frames and build/narration.wav into the files the dashboard plays, in build/out/.
#   bash encode.sh
set -e
cd "$(dirname "$0")/build"
mkdir -p out
FPS=24
AUDIO=(-af "loudnorm=I=-16:TP=-1.5:LRA=11")
# MP4 (H.264 + AAC): plays everywhere, including Safari and iPhones
ffmpeg -y -loglevel error -framerate $FPS -i frames/f%05d.png -i narration.wav "${AUDIO[@]}" \
  -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 96k -ar 44100 -ac 1 -movflags +faststart -shortest out/scriwo-api-explained.mp4
# WebM (VP9 + Opus): smaller, for Chrome and Firefox
ffmpeg -y -loglevel error -framerate $FPS -i frames/f%05d.png -i narration.wav "${AUDIO[@]}" \
  -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -pix_fmt yuv420p -c:a libopus -b:a 64k -ar 48000 -ac 1 -shortest out/scriwo-api-explained.webm
# the picture shown before play: the title card
ffmpeg -y -loglevel error -i frames/f00060.png -frames:v 1 -q:v 3 out/scriwo-api-explained.jpg
ls -la out | awk 'NR>1{print $5, $9}'
