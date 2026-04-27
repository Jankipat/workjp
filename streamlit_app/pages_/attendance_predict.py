"""Attendance prediction page — image upload, webcam capture, or voice clip."""
from __future__ import annotations

from datetime import datetime

import streamlit as st

from db import database as db
from ml import face_recognition as face_ml
from ml import voice_recognition as voice_ml
from utils.session import flash, navigate


def render() -> None:
    user = st.session_state.get("user")
    role = st.session_state.get("role")
    sid = st.session_state.get("active_subject_id")

    if not user or role != "teacher":
        navigate("teacher_login")
        return
    if not sid:
        st.warning("Pick a subject from your dashboard first.")
        if st.button("← Back to dashboard"):
            navigate("teacher_dashboard")
        return

    subj = db.get_subject(sid)
    st.markdown(f"### Attendance · {subj['code']} — {subj['name']}")
    st.caption(f"Session date: {datetime.utcnow().strftime('%Y-%m-%d')}")

    students = db.list_students_for_subject(sid)
    if not students:
        st.warning("No students enrolled in this subject yet.")
        if st.button("← Back"):
            navigate("teacher_dashboard")
        return

    face_candidates = [(s["id"], s["face_embedding"]) for s in students if s["face_embedding"]]
    voice_candidates = [(s["id"], s["voice_embedding"]) for s in students if s["voice_embedding"]]

    tab_img, tab_cam, tab_voice, tab_manual = st.tabs(
        ["📷 Image", "🎥 Webcam", "🎙️ Voice", "✍️ Manual"]
    )

    with tab_img:
        up = st.file_uploader("Upload a photo of the student",
                              type=["jpg", "jpeg", "png"], key="att_img")
        if up and st.button("Recognise face", key="att_img_btn"):
            _process_face(up, sid, face_candidates, students)

    with tab_cam:
        cam = st.camera_input("Capture a frame from webcam")
        if cam and st.button("Recognise face", key="att_cam_btn"):
            _process_face(cam, sid, face_candidates, students)

    with tab_voice:
        voice = st.file_uploader("Upload a 3–5s voice clip",
                                 type=["wav", "mp3", "m4a", "ogg"], key="att_voice")
        if voice and st.button("Recognise voice", key="att_voice_btn"):
            _process_voice(voice, sid, voice_candidates, students)

    with tab_manual:
        options = {f"{s['roll_no']} — {s['name']}": s["id"] for s in students}
        choice = st.selectbox("Mark a student manually", list(options.keys()))
        if st.button("Mark present", key="att_manual_btn"):
            recorded = db.mark_attendance(sid, options[choice], "manual", confidence=None)
            flash("success" if recorded else "warning",
                  "Marked." if recorded else "Already marked today.")
            st.rerun()

    if st.button("← Back to dashboard"):
        navigate("teacher_dashboard")


def _process_face(file, sid, candidates, students):
    if not candidates:
        st.error("No enrolled students have a face profile.")
        return
    bgr = face_ml.load_image(file)
    emb = face_ml.compute_face_embedding(bgr)
    if emb is None:
        st.error("No face detected. Try a clearer image.")
        return
    match = face_ml.match_face(emb, candidates)
    if not match:
        st.warning("No confident match.")
        return
    student = next((s for s in students if s["id"] == match[0]), None)
    recorded = db.mark_attendance(sid, match[0], "face", confidence=match[1])
    if recorded:
        st.success(f"✅ Marked {student['name']} ({student['roll_no']}) — score {match[1]:.2f}")
    else:
        st.info(f"{student['name']} was already marked today.")


def _process_voice(file, sid, candidates, students):
    if not candidates:
        st.error("No enrolled students have a voice profile.")
        return
    emb = voice_ml.compute_voice_embedding(file)
    if emb is None:
        st.error("Could not extract voice features. Try a longer/clearer clip.")
        return
    match = voice_ml.match_voice(emb, candidates)
    if not match:
        st.warning("No confident match.")
        return
    student = next((s for s in students if s["id"] == match[0]), None)
    recorded = db.mark_attendance(sid, match[0], "voice", confidence=match[1])
    if recorded:
        st.success(f"✅ Marked {student['name']} ({student['roll_no']}) — score {match[1]:.2f}")
    else:
        st.info(f"{student['name']} was already marked today.")
