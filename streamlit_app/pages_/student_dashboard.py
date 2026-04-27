"""Student dashboard — see enrolled subjects, attendance history, and join via QR."""
from __future__ import annotations

import pandas as pd
import streamlit as st

from db import database as db
from utils.session import flash, navigate


def render() -> None:
    user = st.session_state.get("user")
    if not user or st.session_state.get("role") != "student":
        navigate("student_login")
        return

    st.markdown(f"### Hi, {user['name']} 🎓")
    st.markdown(f"<span class='chip'>Roll: {user['roll_no']}</span>",
                unsafe_allow_html=True)

    tabs = st.tabs(["My Subjects", "Quick Join (QR / Link)", "My Attendance"])

    with tabs[0]:
        subjects = db.list_subjects_for_student(user["id"])
        if not subjects:
            st.info("You aren't enrolled in any subjects yet. Use Quick Join.")
        for s in subjects:
            st.markdown(
                f"<div class='attendance-card'>"
                f"<span class='chip'>{s['code']}</span>"
                f"<h3>{s['name']}</h3>"
                f"<div class='meta'>{s['description'] or ''}</div>"
                f"</div>",
                unsafe_allow_html=True,
            )

    with tabs[1]:
        st.markdown("Paste an enrollment link or token shared by your teacher.")
        token = st.text_input("Enrollment token or full link")
        if st.button("Join class"):
            t = token.strip()
            if "enroll=" in t:
                t = t.split("enroll=", 1)[1].split("&")[0]
            sid = db.resolve_enroll_token(t)
            if not sid:
                st.error("Token is invalid or expired.")
            else:
                db.enroll_student(sid, user["id"])
                flash("success", "Joined the class!")
                st.rerun()

    with tabs[2]:
        records = db.attendance_for_student(user["id"])
        if not records:
            st.info("No attendance recorded yet.")
            return
        df = pd.DataFrame(
            [{"Date": r["session_date"], "Subject": r["code"],
              "Method": r["method"], "Confidence": f"{r['confidence']:.2f}" if r["confidence"] else "—"}
             for r in records]
        )
        st.dataframe(df, use_container_width=True, hide_index=True)
