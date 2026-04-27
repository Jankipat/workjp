"""AttendAI — AI-powered attendance with face & voice recognition.

Single-entry-point Streamlit app. We deliberately do not use Streamlit's
auto-discovered `pages/` folder so we can keep custom routing & shared
session state under our own control.
"""
from __future__ import annotations

import streamlit as st

from auth import student_auth, teacher_auth
from components import header
from db.database import init_db
from pages_ import (
    attendance_predict,
    attendance_records,
    home,
    student_dashboard,
    teacher_dashboard,
)
from utils.session import init_state, render_flash
from utils.styles import inject_styles


def _consume_query_params() -> None:
    """Honour ?enroll=<token> in the URL by stashing it for the student flow."""
    qp = st.query_params
    token = qp.get("enroll")
    if token:
        st.session_state.enroll_token = token
        if not st.session_state.get("user"):
            st.session_state.page = "student_login"
        # Clear so refresh doesn't re-trigger.
        try:
            del st.query_params["enroll"]
        except Exception:
            pass


PAGES = {
    "home": home.render,
    "teacher_login": teacher_auth.render,
    "student_login": student_auth.render,
    "teacher_dashboard": teacher_dashboard.render,
    "student_dashboard": student_dashboard.render,
    "attendance_predict": attendance_predict.render,
    "attendance_records": attendance_records.render,
}


def main() -> None:
    st.set_page_config(
        page_title="AttendAI · Face & Voice Attendance",
        page_icon="🎓",
        layout="wide",
        initial_sidebar_state="collapsed",
    )
    init_db()
    init_state()
    inject_styles()
    _consume_query_params()

    header.render()
    render_flash()

    page = st.session_state.get("page", "home")
    renderer = PAGES.get(page, home.render)
    renderer()


if __name__ == "__main__":
    main()
