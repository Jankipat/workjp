"""Session state helpers — single place to manage app-wide state.

Streamlit re-runs the script on every interaction, so any cross-rerun state
must live in `st.session_state`.
"""
from __future__ import annotations

import streamlit as st


DEFAULTS = {
    "page": "home",
    "role": None,            # "teacher" | "student" | None
    "user": None,            # dict of logged-in user info
    "active_subject_id": None,
    "enroll_token": None,
    "flash": None,           # (level, message) tuple shown once
}


def init_state() -> None:
    for k, v in DEFAULTS.items():
        if k not in st.session_state:
            st.session_state[k] = v


def navigate(page: str, **kwargs) -> None:
    st.session_state.page = page
    for k, v in kwargs.items():
        st.session_state[k] = v
    st.rerun()


def logout() -> None:
    for k in ("role", "user", "active_subject_id"):
        st.session_state[k] = None
    st.session_state.page = "home"
    st.rerun()


def flash(level: str, message: str) -> None:
    st.session_state.flash = (level, message)


def render_flash() -> None:
    msg = st.session_state.get("flash")
    if not msg:
        return
    level, text = msg
    {
        "success": st.success,
        "error": st.error,
        "warning": st.warning,
        "info": st.info,
    }.get(level, st.info)(text)
    st.session_state.flash = None
