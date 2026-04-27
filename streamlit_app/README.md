# AttendAI · Streamlit App

AI-powered classroom attendance with face and voice recognition.

## Run locally

```bash
cd streamlit_app
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```

Open `http://localhost:8501`. The first run creates `attendance.db` (SQLite)
in the project directory.

## Project layout

```
streamlit_app/
├── app.py                 # entry point, routing & session state
├── .streamlit/config.toml # theme + server config
├── assets/styles.css      # custom CSS overrides
├── auth/                  # teacher & student authentication
├── components/            # header, subject card
├── db/database.py         # SQLite-backed data layer
├── ml/                    # face & voice recognition pipelines
├── pages_/                # one module per route
├── utils/                 # session, styles, qr helpers
├── packages.txt           # apt deps for Streamlit Cloud
├── runtime.txt            # Python version
└── Procfile               # for Heroku-style hosts
```

## Deploy to Streamlit Community Cloud

1. Push this repo to GitHub.
2. On https://share.streamlit.io, point a new app at
   `streamlit_app/app.py` and `requirements.txt`.
3. The included `packages.txt` installs apt deps required by `opencv` and
   `librosa`.
4. Set `APP_BASE_URL` in *Secrets* to your deployed URL so QR enrollment
   links resolve correctly, e.g. `APP_BASE_URL = "https://attendai.streamlit.app"`.

## Notes on the ML pipeline

- Face: OpenCV Haar cascade for detection + LBP-style histogram
  embedding. Lightweight; swap in `face_recognition`/`insightface` for
  production.
- Voice: MFCC mean+std as a speaker descriptor.
- Embeddings are stored as raw `float32` blobs in SQLite.
