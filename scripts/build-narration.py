#!/usr/bin/env python3
"""Pack recorded ElevenLabs takes into one audio sprite + manifest per language.

Each take is one MP3 holding several clips separated by ~1.5 s breaks, recorded from a
scripts/narration/**/<take>.prompt.txt file; <take>.json lists the clips in order as
[{key, text}]. The splitter cuts each take at its N-1 longest silences (N = number of clips),
trims and loudness-matches each clip, then writes:

  src/narration/<lang>.mp3   mono sprite, clips separated by short silences
  src/narration/<lang>.json  {clipKey: [startSeconds, durationSeconds]}

usage: python3 scripts/build-narration.py <dir with downloaded <take>.mp3 files>
Takes: every scripts/narration/<lang>-*.json written by scripts/narration-script.mjs.
"""
import glob, json, os, subprocess, sys
import numpy as np

SR = 24000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT_DIR = os.path.join(ROOT, 'scripts', 'narration')
OUT_DIR = os.path.join(ROOT, 'src', 'narration')
GAP = 0.25        # silence between clips in the sprite
PAD = 0.04        # silence kept around each clip
TARGET_RMS_DB = -19.0
TEMPO = 0.85      # slow the recordings down for small children (pitch and voice character are kept)


def decode(path):
    stretch = f'rubberband=tempo={TEMPO}:formant=preserved:pitchq=quality:transients=smooth,' if TEMPO != 1 else ''
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', stretch + f'aresample={SR}', '-ac', '1',
                          '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def frame_db(x, hop=240):  # 10 ms frames
    n = len(x) // hop
    fr = x[:n * hop].reshape(n, hop)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-9), hop


def silences(x, thresh_db=-40, min_len=0.12):
    db, hop = frame_db(x)
    quiet = db < thresh_db
    out, start = [], None
    for i, q in enumerate(np.append(quiet, False)):
        if q and start is None:
            start = i
        elif not q and start is not None:
            if (i - start) * hop / SR >= min_len:
                out.append((start * hop / SR, i * hop / SR))
            start = None
    return out


def trim(seg, thresh_db=-42):
    db, hop = frame_db(seg)
    loud = np.where(db > thresh_db)[0]
    if not len(loud):
        raise ValueError('empty clip')
    a = max(0, loud[0] * hop - int(PAD * SR))
    b = min(len(seg), (loud[-1] + 1) * hop + int(PAD * SR))
    return seg[a:b]


def normalize(seg):
    db, hop = frame_db(seg)
    active = db[db > db.max() - 25]
    rms = 10 ** (active.mean() / 20)
    g = 10 ** (TARGET_RMS_DB / 20) / max(rms, 1e-6)
    peak = np.abs(seg).max() * g
    if peak > 0.95:
        g *= 0.95 / peak
    seg = seg * g
    fade = int(0.008 * SR)
    seg[:fade] *= np.linspace(0, 1, fade)
    seg[-fade:] *= np.linspace(1, 0, fade)
    return seg


def split_take(mp3, items):
    x = decode(mp3)
    dur = len(x) / SR
    gaps = [(s, e) for s, e in silences(x) if s > 0.05 and e < dur - 0.05]
    k = len(items) - 1
    if len(gaps) < k:
        raise SystemExit(f'{mp3}: found {len(gaps)} pauses, need {k}')
    chosen = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[:k])
    if len(gaps) > k:
        kth = min(e - s for s, e in chosen)
        nxt = sorted((e - s for s, e in gaps if (s, e) not in chosen), reverse=True)[0]
        if kth < 1.15 * nxt:
            raise SystemExit(f'{mp3}: pauses are ambiguous ({kth:.2f}s vs {nxt:.2f}s)')
    cuts = [0] + [int((s + e) / 2 * SR) for s, e in chosen] + [len(x)]
    return [(it['key'], normalize(trim(x[a:b]))) for it, a, b in zip(items, cuts, cuts[1:])]


def main():
    src = sys.argv[1]
    os.makedirs(OUT_DIR, exist_ok=True)
    for lang in ('en', 'ms'):
        takes = sorted(glob.glob(os.path.join(SCRIPT_DIR, f'{lang}-*.json')))
        clips = {}
        for tj in takes:
            name = os.path.basename(tj)[:-5]
            for key, seg in split_take(os.path.join(src, name + '.mp3'), json.load(open(tj))):
                clips[key] = seg
        parts, manifest, t = [np.zeros(int(GAP * SR), np.float32)], {}, GAP
        for key, seg in clips.items():
            manifest[key] = [round(t, 3), round(len(seg) / SR, 3)]
            parts += [seg, np.zeros(int(GAP * SR), np.float32)]
            t += len(seg) / SR + GAP
        audio = np.concatenate(parts).astype(np.float32)
        out = os.path.join(OUT_DIR, lang + '.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-codec:a', 'libmp3lame', '-b:a', '40k', out], input=audio.tobytes(), check=True)
        json.dump(manifest, open(os.path.join(OUT_DIR, lang + '.json'), 'w'), ensure_ascii=False, indent=0)
        print(f'{lang}: {len(manifest)} clips, {t:.1f}s, {os.path.getsize(out) // 1024} KB')


if __name__ == '__main__':
    main()
