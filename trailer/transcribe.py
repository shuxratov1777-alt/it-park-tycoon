import glob, json, os, soundfile as sf, numpy as np
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for f in sorted(glob.glob("work/voice/scene_*.wav")):
    a, sr = sf.read(f, dtype="float32"); a = resample_poly(a, 1, 3).astype(np.float32)
    segs, _ = m.transcribe(a, beam_size=5)
    out[os.path.basename(f)] = [[round(s.start,2), round(s.end,2), s.text.strip()] for s in segs]
json.dump(out, open("narration.json","w"), indent=1, ensure_ascii=False)
for k,v in out.items(): print(k, v)
