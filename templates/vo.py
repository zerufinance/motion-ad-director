"""Voice-over with Kokoro (ONNX), one file per line, plus a timing file.

Run with uv so nothing is installed globally:
  uv run --python 3.12 --with kokoro-onnx --with soundfile python vo.py VO.json audio/vo/
VO.json: {"voice": "am_michael", "speed": 1.0, "lines": [{"id": "V01", "text": "..."}]}
A line may override "voice" or "speed". Writes audio/vo/<id>.wav (24 kHz mono)
and audio/vo/VO-TIMING.json with each line's length in seconds and in frames
at 24 fps. The model files live in ~/.cache/kokoro-onnx/ (kokoro-v1.0.fp16.onnx,
voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases,
model-files-v1.0); the script downloads them when they are missing.
Every line must then be transcribed and compared with its text before it is
muxed (TTS can add or drop words); see references/voiceover.md.
"""
import json, os, sys, urllib.request
import soundfile as sf
from kokoro_onnx import Kokoro

CACHE = os.path.expanduser('~/.cache/kokoro-onnx')
FILES = ['kokoro-v1.0.fp16.onnx', 'voices-v1.0.bin']
BASE = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
FPS = 24

def main(spec_path, out_dir):
    os.makedirs(CACHE, exist_ok=True)
    for f in FILES:
        p = os.path.join(CACHE, f)
        if not os.path.exists(p) or os.path.getsize(p) == 0:
            urllib.request.urlretrieve(BASE + f, p)
    k = Kokoro(os.path.join(CACHE, FILES[0]), os.path.join(CACHE, FILES[1]))
    spec = json.load(open(spec_path))
    os.makedirs(out_dir, exist_ok=True)
    timing = []
    for line in spec['lines']:
        voice = line.get('voice', spec.get('voice', 'am_michael'))
        speed = line.get('speed', spec.get('speed', 1.0))
        samples, rate = k.create(line['text'], voice=voice, speed=speed, lang=spec.get('lang', 'en-us'))
        path = os.path.join(out_dir, f"{line['id']}.wav")
        sf.write(path, samples, rate)
        secs = len(samples) / rate
        timing.append({'id': line['id'], 'text': line['text'], 'voice': voice, 'speed': speed,
                       'seconds': round(secs, 3), 'frames': int(secs * FPS + 0.999)})
        print(f"{line['id']}  {secs:5.2f}s  {line['text']}")
    json.dump(timing, open(os.path.join(out_dir, 'VO-TIMING.json'), 'w'), indent=1)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
