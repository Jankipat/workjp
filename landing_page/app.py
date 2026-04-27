"""AttendAI marketing landing page (Flask).

Deployable on Vercel via the included `vercel.json` (entry point is
`api/index.py`, which re-exports this Flask `app`).
"""
from __future__ import annotations

import os
from pathlib import Path

from flask import Flask, render_template


BASE_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "templates"),
    static_folder=str(BASE_DIR / "static"),
)


@app.route("/")
def index():
    return render_template(
        "index.html",
        app_url=os.environ.get("APP_URL", "https://attendai.streamlit.app"),
        year=2026,
    )


@app.route("/healthz")
def healthz():
    return {"ok": True}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)
