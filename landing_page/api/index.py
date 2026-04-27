"""Vercel serverless entry point for the Flask landing page.

Vercel's Python runtime imports a WSGI/ASGI callable named ``app`` (or the
default export of the module). We expose Flask's WSGI app here.
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

# Make the parent package importable when Vercel runs the function in /var/task.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import app  # noqa: E402  (import after sys.path tweak)


# Vercel looks for `app` (WSGI callable). Re-exported above.
__all__ = ["app"]
