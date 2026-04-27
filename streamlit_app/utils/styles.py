"""Inject the custom stylesheet once per session."""
from __future__ import annotations

from pathlib import Path
import streamlit as st


_STYLES_PATH = Path(__file__).resolve().parent.parent / "assets" / "styles.css"


def inject_styles() -> None:
    if st.session_state.get("_styles_injected"):
        return
    if _STYLES_PATH.exists():
        st.markdown(f"<style>{_STYLES_PATH.read_text()}</style>", unsafe_allow_html=True)
        st.session_state["_styles_injected"] = True
