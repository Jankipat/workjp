"""Home / landing screen inside the Streamlit app."""
from __future__ import annotations

import streamlit as st

from utils.session import navigate


def render() -> None:
    st.markdown(
        "<div class='hero'>"
        "<h1>AI-Powered Attendance, in seconds</h1>"
        "<p>Face and voice recognition for classrooms. Teachers manage subjects, "
        "share QR enrollment, and run attendance from any device.</p>"
        "</div>",
        unsafe_allow_html=True,
    )

    cols = st.columns(2)
    with cols[0]:
        st.markdown(
            "<div class='attendance-card'>"
            "<h3>👩‍🏫 I'm a Teacher</h3>"
            "<p class='meta'>Create subjects, share enrollment links, run attendance, "
            "and analyse records.</p></div>",
            unsafe_allow_html=True,
        )
        if st.button("Open Teacher Portal", use_container_width=True, key="home_teacher"):
            navigate("teacher_login")

    with cols[1]:
        st.markdown(
            "<div class='attendance-card'>"
            "<h3>🎓 I'm a Student</h3>"
            "<p class='meta'>Sign in or join a class with the link / QR code shared "
            "by your teacher.</p></div>",
            unsafe_allow_html=True,
        )
        if st.button("Open Student Portal", use_container_width=True, key="home_student"):
            navigate("student_login")

    st.markdown("### How it works")
    f1, f2, f3 = st.columns(3)
    with f1:
        st.markdown("<div class='attendance-card'><h3>1. Enrol</h3>"
                    "<p class='meta'>Capture face and voice once during onboarding.</p></div>",
                    unsafe_allow_html=True)
    with f2:
        st.markdown("<div class='attendance-card'><h3>2. Recognise</h3>"
                    "<p class='meta'>The model verifies identity from a webcam frame "
                    "or short audio clip.</p></div>",
                    unsafe_allow_html=True)
    with f3:
        st.markdown("<div class='attendance-card'><h3>3. Track</h3>"
                    "<p class='meta'>Teachers see live attendance and exportable records.</p></div>",
                    unsafe_allow_html=True)
