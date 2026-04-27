"""Face recognition pipeline.

We use OpenCV's Haar cascade for detection and a simple normalised
histogram-of-oriented-gradients-style embedding (resized grayscale + LBP
histogram) as a lightweight face descriptor.  This avoids the heavy
`dlib`/`face_recognition` install while still giving a working,
reproducible pipeline for demos.

Embeddings are stored as raw float32 bytes in SQLite so they are easy
to load with `numpy.frombuffer`.
"""
from __future__ import annotations

import io
from typing import Optional

import cv2
import numpy as np
from PIL import Image


_CASCADE = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)
_FACE_SIZE = (100, 100)
MATCH_THRESHOLD = 0.78  # cosine similarity; tune as needed


# ---------------------------------------------------------------------------
# Loading
# ---------------------------------------------------------------------------

def load_image(file_or_bytes) -> np.ndarray:
    """Accept a Streamlit UploadedFile, raw bytes, or PIL Image and return BGR."""
    if isinstance(file_or_bytes, np.ndarray):
        img = file_or_bytes
        if img.ndim == 3 and img.shape[2] == 3:
            return cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
        return img
    if isinstance(file_or_bytes, Image.Image):
        return cv2.cvtColor(np.array(file_or_bytes.convert("RGB")), cv2.COLOR_RGB2BGR)
    if hasattr(file_or_bytes, "read"):
        data = file_or_bytes.read()
    else:
        data = file_or_bytes
    pil = Image.open(io.BytesIO(data)).convert("RGB")
    return cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)


# ---------------------------------------------------------------------------
# Detection / embedding
# ---------------------------------------------------------------------------

def detect_face(bgr: np.ndarray) -> Optional[tuple[int, int, int, int]]:
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    faces = _CASCADE.detectMultiScale(gray, scaleFactor=1.2, minNeighbors=5,
                                      minSize=(60, 60))
    if len(faces) == 0:
        return None
    # Pick the largest detected face.
    faces = sorted(faces, key=lambda r: r[2] * r[3], reverse=True)
    x, y, w, h = faces[0]
    return int(x), int(y), int(w), int(h)


def _lbp(image: np.ndarray) -> np.ndarray:
    """Compute a 256-bin local-binary-pattern histogram (uint8 grayscale)."""
    img = image.astype(np.int16)
    h, w = img.shape
    out = np.zeros_like(img, dtype=np.uint8)
    centre = img[1:-1, 1:-1]
    nb = [
        img[:-2, :-2], img[:-2, 1:-1], img[:-2, 2:],
        img[1:-1, 2:], img[2:, 2:], img[2:, 1:-1],
        img[2:, :-2], img[1:-1, :-2],
    ]
    for i, n in enumerate(nb):
        out[1:-1, 1:-1] |= ((n >= centre).astype(np.uint8) << i)
    hist, _ = np.histogram(out, bins=256, range=(0, 256), density=True)
    return hist.astype(np.float32)


def compute_face_embedding(bgr: np.ndarray) -> Optional[np.ndarray]:
    bbox = detect_face(bgr)
    if bbox is None:
        return None
    x, y, w, h = bbox
    face = bgr[y:y + h, x:x + w]
    gray = cv2.cvtColor(face, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)
    gray = cv2.resize(gray, _FACE_SIZE)
    pixel_vec = (gray.flatten().astype(np.float32) / 255.0)
    lbp_vec = _lbp(gray)
    emb = np.concatenate([pixel_vec, lbp_vec])
    n = np.linalg.norm(emb)
    if n == 0:
        return None
    return (emb / n).astype(np.float32)


def serialize_embedding(emb: np.ndarray) -> bytes:
    return emb.astype(np.float32).tobytes()


def deserialize_embedding(blob: bytes) -> np.ndarray:
    return np.frombuffer(blob, dtype=np.float32)


def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    if a.shape != b.shape:
        return 0.0
    return float(np.dot(a, b))  # already unit norm


def match_face(probe_emb: np.ndarray, candidates: list[tuple[int, bytes]]
               ) -> Optional[tuple[int, float]]:
    """Return (student_id, similarity) of the best match above threshold."""
    best: Optional[tuple[int, float]] = None
    for sid, blob in candidates:
        if not blob:
            continue
        try:
            ref = deserialize_embedding(blob)
        except Exception:
            continue
        score = cosine_similarity(probe_emb, ref)
        if best is None or score > best[1]:
            best = (sid, score)
    if best and best[1] >= MATCH_THRESHOLD:
        return best
    return None
