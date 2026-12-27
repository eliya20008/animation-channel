#!/usr/bin/env bash
# make.sh <slug> voice | timing | audio | stills <seconds...> | listen | pack | all
set -euo pipefail
cd "$(dirname "$0")"; slug="$1"; step="$2"; shift 2; export EP_DIR="ep/$slug"; test -d "$EP_DIR"; mkdir -p "$EP_DIR/vo"
voice(){ python3 "$EP_DIR/voice.py"; }
timing(){ python3 "$EP_DIR/timing.py"; }
audio(){ python3 "$EP_DIR/audio.py"; ffmpeg -loglevel error -y -i "$EP_DIR/mix_raw.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=11" -ar 48000 -c:a aac -b:a 224k "$EP_DIR/mix.m4a"; }
stills(){ echo "import * as F from '../$EP_DIR/main.js';window.F=F;" > src/dev.js; npx esbuild src/dev.js --bundle --outfile=dev.bundle.js --log-level=warning; rm -rf shots; node stills.mjs "$EP_DIR" .5 "$@" | grep -v Driver; ffmpeg -loglevel error -y -pattern_type glob -i 'shots/*.jpg' -vf "scale=400:-1,tile=5x2" -frames:v 1 sheet.jpg; echo "see engine/sheet.jpg"; }
listen(){ ffmpeg -loglevel error -y -i "$EP_DIR/mix.m4a" -ar 16000 -ac 1 "$EP_DIR/m16.wav"; python3 -c "
import soundfile as sf;from faster_whisper import WhisperModel
a,_=sf.read('$EP_DIR/m16.wav',dtype='float32')
for x in WhisperModel('base.en',compute_type='int8').transcribe(a,condition_on_previous_text=False)[0]:print(round(x.start,1),x.text)"; }
pack(){ python3 pack.py; }
all(){ voice; timing; audio; pack; }
"$step" "$@"
