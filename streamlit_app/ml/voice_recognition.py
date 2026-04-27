"""Voice recognition pipeline using MFCC averages as a lightweight embedding."""
from __future__ import annotations

import io
from typing import Optional

import numpy as np

try:  # librosa is heavy; fall back to a stub if it isn't available
    import librosa
    _HAS_LIBROSA = True
except Exception:  # pragma: no cover
    _HAS_LIBROSA = False


SAMPLE_RATE = 16000
N_MFCC = 20
MATCH_THRESHOLD = 0.82


def _load_audio(file_or_bytes) -> tuple[np.ndarray, int]:
    if hasattr(file_or_bytes, "read"):
        data = file_or_bytes.read()
    else:
        data = file_or_bytes
    if not _HAS_LIBROSA:
        raise RuntimeError("librosa is required to process audio. Install requirements.txt.")
    y, sr = librosa.load(io.BytesIO(data), sr=SAMPLE_RATE, mono=True)
    return y, sr


def compute_voice_embedding(file_or_bytes) -> Optional[np.ndarray]:
    """Return a normalised MFCC-mean+std vector (size 2*N_MFCC)."""
    try:
        y, sr = _load_audio(file_or_bytes)
    except Exception:
        return None
    if len(y) < sr // 2:  # < 0.5s
        return None
    mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=N_MFCC)
    mean = mfcc.mean(axis=1)
    std = mfcc.std(axis=1)
    emb = np.concatenate([mean, std]).astype(np.float32)
    n = np.linalg.norm(emb)
    if n == 0:
        return None
    return emb / n


def serialize_embedding(emb: np.ndarray) -> bytes:
    return emb.astype(np.float32).tobytes()


def deserialize_embedding(blob: bytes) -> np.ndarray:
    return np.frombuffer(blob, dtype=np.float32)


def cosine_similarity(a: np.ndarray, b: np.ndarray) -> float:
    if a.shape != b.shape:
        return 0.0
    return float(np.dot(a, b))


def match_voice(probe_emb: np.ndarray, candidates: list[tuple[int, bytes]]
                ) -> Optional[tuple[int, float]]:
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
