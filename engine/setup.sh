#!/usr/bin/env bash
# One-time setup on a fresh machine.
set -euo pipefail
cd "$(dirname "$0")"
npm install --silent
python3 -c "import kokoro_onnx,soundfile,scipy,faster_whisper" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx soundfile scipy faster-whisper
mkdir -p models
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s models/$f ] || curl -fsSL -o models/$f https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f; done
command -v ffmpeg google-chrome >/dev/null && echo "setup ok"
