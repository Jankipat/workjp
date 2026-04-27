"""Student authentication and enrollment.

Students sign in with their roll number, then verify identity with face
and/or voice. New students enrol via a teacher-shared link/QR which seeds
`st.session_state.enroll_token`.
"""
from __future__ import annotations

import streamlit as st

from db import database as db
from ml import face_recognition as face_ml
from ml import voice_recognition as voice_ml
from utils.session import flash, navigate


def render() -> None:
    token = st.session_state.get("enroll_token")
    subject_from_token = db.resolve_enroll_token(token) if token else None

    st.markdown("<div class='hero'><h1>Student Portal</h1>"
                "<p>Sign in with your roll number, or enrol with a class link / QR.</p></div>",
                unsafe_allow_html=True)

    tab_login, tab_enrol = st.tabs(["Sign In", "New Enrollment"])

    with tab_login:
        _render_login()

    with tab_enrol:
        _render_enrol(subject_from_token)

    if st.button("← Back to home"):
        navigate("home")


def _render_login() -> None:
    roll = st.text_input("Roll number")
    if st.button("Continue", key="student_login_btn"):
        s = db.get_student_by_roll(roll)
        if not s:
            st.error("No student found with that roll number. Use the Enrollment tab.")
            return
        st.session_state.user = {
            "id": s["id"],
            "name": s["name"],
            "roll_no": s["roll_no"],
            "email": s["email"],
        }
        st.session_state.role = "student"
        flash("success", f"Welcome, {s['name']}!")
        navigate("student_dashboard")


def _render_enrol(subject_id_from_token: int | None) -> None:
    if subject_id_from_token:
        subj = db.get_subject(subject_id_from_token)
        if subj:
            st.info(f"Enrolling for subject: **{subj['code']} — {subj['name']}**")

    name = st.text_input("Full name", key="enrol_name")
    roll = st.text_input("Roll number", key="enrol_roll")
    email = st.text_input("Email (optional)", key="enrol_email")

    st.markdown("#### Step 1 — Capture your face")
    cam = st.camera_input("Look at the camera and click capture", key="enrol_cam")
    upload = None
    if cam is None:
        upload = st.file_uploader("…or upload a clear face photo (JPG/PNG)",
                                  type=["jpg", "jpeg", "png"], key="enrol_upload")

    st.markdown("#### Step 2 — Record your voice (optional but recommended)")
    voice = st.file_uploader("Upload a 3–5s WAV/MP3 clip saying your name",
                             type=["wav", "mp3", "m4a", "ogg"], key="enrol_voice")

    if st.button("Complete enrollment", key="enrol_submit"):
        if not name.strip() or not roll.strip():
            st.error("Name and roll number are required.")
            return
        if db.get_student_by_roll(roll):
            st.error("That roll number is already registered. Sign in instead.")
            return

        face_blob = None
        source = cam or upload
        if source is not None:
            bgr = face_ml.load_image(source)
            emb = face_ml.compute_face_embedding(bgr)
            if emb is None:
                st.error("Could not detect a face in the image. Try a clearer, front-facing photo.")
                return
            face_blob = face_ml.serialize_embedding(emb)
        else:
            st.error("Please capture or upload a face image.")
            return

        voice_blob = None
        if voice is not None:
            v_emb = voice_ml.compute_voice_embedding(voice)
            if v_emb is None:
                st.warning("Could not extract voice features — continuing without voice.")
            else:
                voice_blob = voice_ml.serialize_embedding(v_emb)

        sid = db.create_student(roll, name, email, face_blob, voice_blob)

        if subject_id_from_token:
            db.enroll_student(subject_id_from_token, sid)

        st.session_state.user = {"id": sid, "name": name, "roll_no": roll, "email": email}
        st.session_state.role = "student"
        st.session_state.enroll_token = None
        flash("success", "Enrollment complete! You're signed in.")
        navigate("student_dashboard")
