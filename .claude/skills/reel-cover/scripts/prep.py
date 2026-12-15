"""Prepare 9:16 cover plates: shift the photo down, extend the wall, cut out the person.

Usage: prep.py <source_dir> <out_dir> [ids...]
Writes <id>_bg.png (full plate), <id>_fg.png (person RGBA), and meta.json (head top, face box, shift).
"""
import json, os, sys
import cv2, numpy as np
import mediapipe as mp
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.core.base_options import BaseOptions

FX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'effects')
W, H = 1080, 1920
HEAD_TARGET = int(os.environ.get("HEAD_TARGET", 640))   # where the top of the head lands on the 1920 canvas (override per photo, e.g. full-body shots)
MAX_SHIFT = 560

src, out = sys.argv[1], sys.argv[2]
ids = sys.argv[3:] or sorted(f[:-4] for f in os.listdir(src) if f.startswith('a') and f.endswith('.png'))
os.makedirs(out, exist_ok=True)

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path=f'{FX}/models/selfie_segmenter.tflite'),
    running_mode=vision.RunningMode.IMAGE, output_confidence_masks=True, output_category_mask=False))
fd = cv2.FaceDetectorYN.create(f'{FX}/models/yunet.onnx', '', (W, H), 0.6, 0.3, 20)


def guided(I, p, r=6, eps=1e-3):
    box = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mI, mp_ = box(I), box(p); a = (box(I * p) - mI * mp_) / (box(I * I) - mI * mI + eps); b = mp_ - a * mI
    return np.clip(box(a) * I + box(b), 0, 1)


def person_mask(rgb):
    img = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb))
    m = seg.segment(img).confidence_masks[-1].numpy_view().astype(np.float32)
    m = m.reshape(m.shape[0], m.shape[1])
    m = cv2.resize(m, (rgb.shape[1], rgb.shape[0]), interpolation=cv2.INTER_CUBIC)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    m = guided(gray, m)
    # The wall is plain and light: anything clearly darker than the wall near the edge is the person.
    wall = np.median(gray[:40], axis=0, keepdims=True)
    darker = np.clip((wall - gray - 0.06) / 0.08, 0, 1)
    band = (m > 0.08) & (m < 0.92)
    m = np.where(band, np.maximum(m, darker * (m > 0.2)), m)
    m = np.clip((m - 0.5) * 1.8 + 0.5, 0, 1)
    return cv2.GaussianBlur(m, (3, 3), 0)


WALL = np.array([236, 236, 237], np.float32)  # BGR of the approved grid's wall


def match_wall(plate, m):
    """Flatten and recolour the wall to the grid's light grey; leave the person untouched."""
    small = cv2.resize(plate, (W // 8, H // 8), interpolation=cv2.INTER_AREA).astype(np.float32)
    ms = cv2.resize(m, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    hole = cv2.dilate((ms > 0.05).astype(np.uint8), np.ones((9, 9), np.uint8))
    filled = cv2.inpaint(np.clip(small, 0, 255).astype(np.uint8), hole, 12, cv2.INPAINT_TELEA).astype(np.float32)
    field = cv2.GaussianBlur(filled, (0, 0), 18)
    field = cv2.resize(field, (W, H), interpolation=cv2.INTER_CUBIC)
    gain = WALL[None, None, :] / np.maximum(field, 1)
    person = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)), (0, 0), 2)[..., None]
    g = gain * (1 - person) + person
    return np.clip(plate.astype(np.float32) * g, 0, 255).astype(np.uint8)


meta = {}
mp_path = os.path.join(out, 'meta.json')
if os.path.exists(mp_path): meta = json.load(open(mp_path))
rng = np.random.default_rng(7)

for i in ids:
    bgr = cv2.imread(os.path.join(src, i + '.png'))
    bgr = cv2.resize(bgr, (W, H), interpolation=cv2.INTER_LANCZOS4)
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    m = person_mask(rgb)
    rows = np.where((m > 0.5).sum(1) > 6)[0]
    head = int(rows[0]) if len(rows) else 200
    dy = int(np.clip(HEAD_TARGET - head, 0, MAX_SHIFT))

    # Plate: shift down, extend the wall upward from the top rows with a soft seam.
    plate = np.zeros_like(bgr)
    plate[dy:] = bgr[:H - dy]
    mplate = np.zeros_like(m); mplate[dy:] = m[:H - dy]
    if dy:
        strip = bgr[:24].astype(np.float32).mean(0, keepdims=True)
        strip = cv2.GaussianBlur(strip, (0, 0), sigmaX=6)
        top_rows = np.repeat(strip, dy + 60, 0)
        top_rows += rng.normal(0, 1.4, top_rows.shape)
        fill = np.clip(top_rows, 0, 255).astype(np.uint8)
        plate[:dy] = fill[:dy]
        seam = np.linspace(1, 0, 60)[:, None, None]
        reg = plate[dy:dy + 60].astype(np.float32)
        plate[dy:dy + 60] = (fill[dy:dy + 60] * seam + reg * (1 - seam)).astype(np.uint8)

    plate = match_wall(plate, mplate)
    cv2.imwrite(os.path.join(out, f'{i}_bg.png'), plate)
    rgba = np.dstack([plate, (mplate * 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(out, f'{i}_fg.png'), rgba)

    _, f = fd.detect(plate)
    face = None
    if f is not None and len(f):
        r = max(f, key=lambda r: r[2] * r[3] * r[-1]); face = [float(r[0]), float(r[1]), float(r[2]), float(r[3])]
    rows = np.where((mplate > 0.5).sum(1) > 6)[0]
    hx = np.where(mplate[int(rows[0]) + 30] > 0.5)[0] if len(rows) else []
    meta[i] = {'dy': dy, 'head_top': int(rows[0]) if len(rows) else None,
               'head_cx': float(np.mean(hx)) if len(hx) else W / 2, 'face': face}
    print(i, meta[i])

json.dump(meta, open(mp_path, 'w'), indent=1)
