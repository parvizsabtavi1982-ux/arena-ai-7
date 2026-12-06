"""المقيّس: measure reference Shorts as NUMBERS (room 1).

usage: python src/engine/tools/measure.py <folder of mp4s> <out folder> [--no-speech] [--lang en|ar]

For every video it writes <out>/<name>.json and contact sheets (<name>-sheetNN.jpg, one tile every 0.5 s), then
<out>/summary.md with the medians across all videos. What it measures:
- cuts: the NAIVE count (big frame-to-frame change) and the CHECKED count (a big change that a camera move can't
  explain: after aligning the two frames by translation + zoom they still differ). Look at the tiles around the
  naive cuts before you trust either number.
- camera: global motion per frame (optical flow at 135x240): % of frames where the picture moves, median px/s, zoom
  (push-in / pull-out) share; % of fully still frames.
- colour: share of warm (orange/yellow) vs cool (teal/blue) among saturated pixels, mean brightness and saturation,
  and how they change over the video (start / middle / end thirds).
- captions: the vertical position and height of the biggest white-with-dark-outline text band (fraction of the
  frame height), and how many of the sampled frames have one.
- sound: integrated loudness (LUFS), loudness range and true peak (ffmpeg ebur128).
- speech (faster-whisper, word times): words, words per second, longest pause, the first sentence and when it ends
  (the hook), and how long the picture runs after the last word.
"""
import argparse, json, pathlib, re, subprocess, sys

import cv2
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
W, H = 135, 240  # analysis size (9:16)


def frames(path):
    cap = cv2.VideoCapture(str(path))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    while True:
        ok, f = cap.read()
        if not ok:
            break
        yield fps, f
    cap.release()


def align_residual(a, b):
    """mean abs diff left after aligning b to a with an affine (translation + uniform zoom) found by ECC"""
    warp = np.eye(2, 3, dtype=np.float32)
    try:
        _, warp = cv2.findTransformECC(a, b, warp, cv2.MOTION_AFFINE,
                                       (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 40, 1e-4), None, 1)
        bw = cv2.warpAffine(b, warp, (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP)
        m = np.zeros_like(a); m[8:-8, 8:-8] = 1
        return float(np.abs(a.astype(np.float32) - bw.astype(np.float32))[m > 0].mean())
    except cv2.error:
        return 255.0


def caption_band(bgr):
    """y centre and height (fractions) of the largest bright-white text band with dark edges, or None"""
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    white = ((hsv[..., 2] > 225) & (hsv[..., 1] < 45)).astype(np.uint8)
    dark = (hsv[..., 2] < 70).astype(np.uint8)
    edge = cv2.dilate(dark, np.ones((5, 5), np.uint8))
    text = white & edge  # white pixels touching a dark outline
    rows = text.sum(1)
    if rows.max() < bgr.shape[1] * 0.02:
        return None
    on = rows > bgr.shape[1] * 0.02
    best, cur, start = (0, 0, 0), 0, 0
    for y, v in enumerate(on):
        if v:
            if cur == 0:
                start = y
            cur += 1
            if cur > best[0]:
                best = (cur, start, y)
        else:
            cur = 0
    if best[0] < 6:
        return None
    hgt = best[2] - best[1] + 1
    return ((best[1] + best[2]) / 2 / bgr.shape[0], hgt / bgr.shape[0])


def loudness(path):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    t = r.stderr[r.stderr.rfind("Summary:"):]
    g = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", t).group(1)) if re.search(k + r":\s+(-?[\d.]+)", t) else None
    return {"lufs": g("I"), "lra": g("LRA"), "true_peak": g("Peak")}


_model = None
LANG = "en"   # --lang: the reference Shorts are English; our own Shorts are Arabic (multilingual model)


def speech(path):
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel("small.en" if LANG == "en" else "small", device="cpu", compute_type="int8")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    pcm = np.frombuffer(raw, dtype=np.float32)
    segs, _ = _model.transcribe(pcm, language=LANG, word_timestamps=True, vad_filter=False)
    words = [w for s in segs for w in (s.words or [])]
    if not words:
        return {}
    text = " ".join(w.word.strip() for w in words)
    first = re.split(r"(?<=[.?!])\s", text, maxsplit=1)[0]
    n_first = len(first.split())
    gaps = [b.start - a.end for a, b in zip(words, words[1:])]
    span = words[-1].end - words[0].start
    return {"words": len(words), "wps": round(len(words) / span, 2), "first_word_at": round(words[0].start, 2),
            "longest_pause": round(max(gaps), 2) if gaps else 0, "pauses_over_0_4": sum(g > 0.4 for g in gaps),
            "hook": first, "hook_ends": round(words[min(n_first, len(words)) - 1].end, 2),
            "last_word_end": round(words[-1].end, 2), "transcript": text}


def measure(path, out, do_speech):
    name = path.stem
    prev = None
    diffs, motion, zoom, still, warm, cool, bright, sat, caps, cap_hits = [], [], [], [], [], [], [], [], [], 0
    tiles, fps = [], 30
    small_frames = []
    for i, (fps, f) in enumerate(frames(path)):
        g = cv2.cvtColor(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        small_frames.append(g)
        if i % max(1, int(round(fps / 2))) == 0:  # every 0.5 s: a tile, colour, captions
            tiles.append(cv2.resize(f, (180, 320), interpolation=cv2.INTER_AREA))
            hsv = cv2.cvtColor(cv2.resize(f, (270, 480)), cv2.COLOR_BGR2HSV)
            s = hsv[..., 1] > 90
            hue = hsv[..., 0][s].astype(np.float32) * 2  # degrees
            n = max(1, s.sum())
            warm.append(float(((hue >= 10) & (hue <= 55)).sum() / n))
            cool.append(float(((hue >= 170) & (hue <= 250)).sum() / n))
            bright.append(float(hsv[..., 2].mean() / 255))
            sat.append(float(hsv[..., 1].mean() / 255))
            cb = caption_band(cv2.resize(f, (540, 960)))
            if cb:
                cap_hits += 1
                caps.append(cb)
        if prev is not None:
            d = float(np.abs(g.astype(np.float32) - prev.astype(np.float32)).mean())
            diffs.append(d)
            flow = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 2, 9, 2, 5, 1.1, 0)
            mag = np.linalg.norm(flow, axis=2)
            motion.append(float(np.median(mag)))
            ys, xs = np.mgrid[0:H, 0:W]
            rad = np.stack([xs - W / 2, ys - H / 2], -1)
            div = (flow * rad).sum(-1) / (np.linalg.norm(rad, axis=-1) + 1e-3)
            zoom.append(float(np.median(div)))
            still.append(d < 0.6)
        prev = g
    n = len(small_frames)
    dur = n / fps
    diffs = np.array(diffs)
    # NAIVE cuts: frame change far above the video's normal change
    thr = max(18.0, float(np.median(diffs) * 6))
    naive = [i + 1 for i, d in enumerate(diffs) if d > thr and (i == 0 or diffs[i - 1] <= thr)]
    # CHECKED cuts: the change can't be explained by a camera move (aligned residual stays high)
    checked = []
    for k in naive:
        res = align_residual(small_frames[k - 1], small_frames[k])
        if res > 14:
            checked.append(k)
    motion = np.array(motion) * (1080 / W)  # px per frame at full width
    moving = motion > 1.0
    sheets = []
    for j in range(0, len(tiles), 30):
        grid = tiles[j:j + 30]
        while len(grid) < 30:
            grid.append(np.zeros_like(tiles[0]))
        rows = [np.hstack(grid[r * 10:(r + 1) * 10]) for r in range(3)]
        sheet = np.vstack(rows)
        for t in range(30):
            ts = (j + t) * 0.5
            if j + t < len(tiles):
                cv2.putText(sheet, f"{ts:.1f}", (6 + (t % 10) * 180, 22 + (t // 10) * 320), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
        p = out / f"{name}-sheet{j // 30 + 1:02d}.jpg"
        cv2.imwrite(str(p), sheet, [cv2.IMWRITE_JPEG_QUALITY, 80])
        sheets.append(p.name)
    third = lambda a: [round(float(np.mean(x)), 3) for x in np.array_split(np.array(a), 3)]
    r = {
        "name": name, "duration": round(dur, 2), "fps": fps,
        "cuts_naive": len(naive), "cuts_naive_every_s": round(dur / max(1, len(naive)), 2),
        "cuts_naive_at": [round(k / fps, 2) for k in naive],
        "cuts_checked": len(checked), "cuts_checked_at": [round(k / fps, 2) for k in checked],
        "moving_pct": round(100 * float(moving.mean()), 1), "still_pct": round(100 * float(np.mean(still)), 1),
        "motion_px_per_s_median": round(float(np.median(motion)) * fps, 1),
        "zoom_in_pct": round(100 * float((np.array(zoom) > 0.02).mean()), 1),
        "zoom_out_pct": round(100 * float((np.array(zoom) < -0.02).mean()), 1),
        "warm_share": round(float(np.mean(warm)), 3), "cool_share": round(float(np.mean(cool)), 3),
        "warm_by_third": third(warm), "cool_by_third": third(cool), "brightness_by_third": third(bright),
        "brightness": round(float(np.mean(bright)), 3), "saturation": round(float(np.mean(sat)), 3),
        "caption_frames_pct": round(100 * cap_hits / max(1, len(tiles)), 1),
        "caption_y_median": round(float(np.median([c[0] for c in caps])), 3) if caps else None,
        "caption_h_median": round(float(np.median([c[1] for c in caps])), 3) if caps else None,
        "sheets": sheets,
    }
    r.update(loudness(path))
    if do_speech:
        sp = speech(path)
        r.update({k: v for k, v in sp.items()})
        if sp.get("last_word_end"):
            r["tail_after_last_word"] = round(dur - sp["last_word_end"], 2)
    (out / f"{name}.json").write_text(json.dumps(r, indent=1, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o)),
                                      encoding="utf-8")
    return r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--no-speech", action="store_true")
    ap.add_argument("--lang", default="en", help="speech language (en for the references, ar for our Shorts)")
    a = ap.parse_args()
    global LANG; LANG = a.lang
    src, out = pathlib.Path(a.src), pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    res = []
    for p in sorted(src.glob("*.mp4")):
        r = measure(p, out, not a.no_speech)
        res.append(r)
        print(f"{r['name']}: {r['duration']}s cuts naive {r['cuts_naive']} / checked {r['cuts_checked']}, moving {r['moving_pct']}%, "
              f"warm {r['warm_share']} cool {r['cool_share']}, captions y {r['caption_y_median']} h {r['caption_h_median']}, "
              f"{r.get('lufs')} LUFS, {r.get('wps')} w/s")
    keys = ["duration", "cuts_naive", "cuts_naive_every_s", "cuts_checked", "moving_pct", "still_pct", "motion_px_per_s_median",
            "zoom_in_pct", "zoom_out_pct", "warm_share", "cool_share", "brightness", "saturation", "caption_frames_pct",
            "caption_y_median", "caption_h_median", "lufs", "lra", "true_peak", "words", "wps", "longest_pause",
            "pauses_over_0_4", "hook_ends", "tail_after_last_word"]
    lines = ["# Measured: " + src.name, "", "| metric | median | min | max |", "|---|---|---|---|"]
    for k in keys:
        v = [r[k] for r in res if r.get(k) is not None]
        if v:
            lines.append(f"| {k} | {round(float(np.median(v)), 3)} | {min(v)} | {max(v)} |")
    lines += ["", "## Hooks (first sentence)", ""] + [f"- **{r['name']}** ({r.get('hook_ends')} s): {r.get('hook')}" for r in res if r.get("hook")]
    (out / "summary.md").write_text("\n".join(lines), encoding="utf-8")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
