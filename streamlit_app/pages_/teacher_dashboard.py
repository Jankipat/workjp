"""Teacher dashboard with tabs for Subjects, Students, and Insights."""
from __future__ import annotations

import os
import pandas as pd
import streamlit as st

from components import subject_card
from db import database as db
from utils.session import flash, navigate

BASE_URL = os.environ.get("APP_BASE_URL", "http://localhost:8501")


def render() -> None:
    user = st.session_state.get("user")
    if not user or st.session_state.get("role") != "teacher":
        navigate("teacher_login")
        return

    st.markdown(f"### Welcome, {user['name']} 👋")
    tabs = st.tabs(["📚 Subjects", "👥 Students", "📊 Insights"])

    with tabs[0]:
        _render_subjects(user["id"])
    with tabs[1]:
        _render_students(user["id"])
    with tabs[2]:
        _render_insights(user["id"])


def _render_subjects(teacher_id: int) -> None:
    with st.expander("➕ Create new subject"):
        with st.form("new_subject"):
            code = st.text_input("Code (e.g. CS101)")
            name = st.text_input("Name")
            desc = st.text_area("Description", height=80)
            ok = st.form_submit_button("Create")
        if ok:
            if not code or not name:
                st.error("Code and name are required.")
            else:
                db.create_subject(code, name, desc, teacher_id)
                flash("success", f"Created {code} — {name}")
                st.rerun()

    subjects = db.list_subjects(teacher_id)
    if not subjects:
        st.info("No subjects yet — create one above.")
        return

    for s in subjects:
        subject_card.render(s, teacher_view=True, base_url=BASE_URL)


def _render_students(teacher_id: int) -> None:
    subjects = db.list_subjects(teacher_id)
    if not subjects:
        st.info("Create a subject first to manage its students.")
        return
    options = {f"{s['code']} — {s['name']}": s["id"] for s in subjects}
    label = st.selectbox("Subject", list(options.keys()))
    sid = options[label]

    students = db.list_students_for_subject(sid)
    if not students:
        st.info("No students enrolled yet. Share the enrollment link from the subject card.")
        return
    df = pd.DataFrame(
        [{"Roll": s["roll_no"], "Name": s["name"], "Email": s["email"] or "—",
          "Has face": "✅" if s["face_embedding"] else "—",
          "Has voice": "✅" if s["voice_embedding"] else "—"}
         for s in students]
    )
    st.dataframe(df, use_container_width=True, hide_index=True)


def _render_insights(teacher_id: int) -> None:
    subjects = db.list_subjects(teacher_id)
    total_students = sum(len(db.list_students_for_subject(s["id"])) for s in subjects)
    total_marks = sum(len(db.attendance_for_subject(s["id"])) for s in subjects)

    c1, c2, c3 = st.columns(3)
    c1.metric("Subjects", len(subjects))
    c2.metric("Enrolled students", total_students)
    c3.metric("Attendance marks", total_marks)

    if not subjects:
        return

    rows = []
    for s in subjects:
        marks = db.attendance_for_subject(s["id"])
        for m in marks:
            rows.append({"Subject": s["code"], "Date": m["session_date"], "Method": m["method"]})
    if rows:
        df = pd.DataFrame(rows)
        st.markdown("#### Marks by date")
        chart = df.groupby(["Date", "Subject"]).size().unstack(fill_value=0)
        st.bar_chart(chart)
