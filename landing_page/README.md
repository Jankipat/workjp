# AttendAI · Landing Page (Flask, deploy on Vercel)

Marketing site that explains the AttendAI Streamlit app.

## Run locally

```bash
cd landing_page
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python app.py        # http://localhost:5000
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **New Project → Import** the repo.
3. Set the **Root Directory** to `landing_page`.
4. Vercel detects `vercel.json` and builds `api/index.py` with the Python
   runtime; `static/**` is served as-is.
5. Optional: set the env var `APP_URL` to the deployed Streamlit app URL
   (default falls back to `https://attendai.streamlit.app`).

## Structure

```
landing_page/
├── api/index.py         # Vercel Python serverless entry → exports Flask `app`
├── app.py               # Flask routes
├── templates/index.html # Landing page
├── static/
│   ├── css/style.css    # Responsive styles
│   └── js/main.js       # Mobile nav + smooth scrolling
├── requirements.txt
└── vercel.json
```
