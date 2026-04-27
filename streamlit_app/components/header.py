"""Top header rendered on every page."""
from __future__ import annotations

import streamlit as st

from utils.session import logout, navigate


def render() -> None:
    cols = st.columns([6, 2, 2, 2])
    with cols[0]:
        st.markdown(
            "<div style='display:flex;align-items:center;gap:10px;'>"
            "<div style='width:36px;height:36px;border-radius:10px;"
            "background:linear-gradient(135deg,#6C63FF,#8A7CFF);"
            "display:flex;align-items:center;justify-content:center;color:white;"
            "font-weight:800;'>A</div>"
            "<div><strong style='font-size:1.1rem;'>AttendAI</strong>"
            "<div style='color:#6b6b80;font-size:0.8rem;'>Face & Voice Attendance</div>"
            "</div></div>",
            unsafe_allow_html=True,
        )
    with cols[1]:
        if st.button("Home", use_container_width=True, key="hdr_home"):
            navigate("home")
    with cols[2]:
        role = st.session_state.get("role")
        if role == "teacher":
            if st.button("Dashboard", use_container_width=True, key="hdr_dash"):
                navigate("teacher_dashboard")
        elif role == "student":
            if st.button("Dashboard", use_container_width=True, key="hdr_dash"):
                navigate("student_dashboard")
        else:
            if st.button("Teacher", use_container_width=True, key="hdr_teach"):
                navigate("teacher_login")
    with cols[3]:
        if st.session_state.get("user"):
            if st.button("Sign out", use_container_width=True, key="hdr_logout"):
                logout()
        else:
            if st.button("Student", use_container_width=True, key="hdr_stu"):
                navigate("student_login")

    st.markdown("<hr style='border:none;border-top:1px solid rgba(108,99,255,0.12);"
                "margin:10px 0 20px 0;'>", unsafe_allow_html=True)
