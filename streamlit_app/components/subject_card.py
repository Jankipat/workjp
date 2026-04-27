"""Subject card with comments and share-link affordances."""
from __future__ import annotations

import streamlit as st

from db import database as db
from utils.qr import make_qr_png
from utils.session import navigate


def _share_url(token: str, base: str) -> str:
    base = base.rstrip("/")
    return f"{base}/?enroll={token}"


def render(subject, teacher_view: bool = True, base_url: str = "http://localhost:8501") -> None:
    st.markdown(
        f"<div class='attendance-card'>"
        f"<span class='chip'>{subject['code']}</span>"
        f"<h3>{subject['name']}</h3>"
        f"<div class='meta'>{subject['description'] or ''}</div>"
        f"</div>",
        unsafe_allow_html=True,
    )

    cols = st.columns(3 if teacher_view else 1)

    if teacher_view:
        with cols[0]:
            if st.button("Take attendance", key=f"take_{subject['id']}",
                         use_container_width=True):
                navigate("attendance_predict", active_subject_id=subject["id"])
        with cols[1]:
            if st.button("View records", key=f"recs_{subject['id']}",
                         use_container_width=True):
                navigate("attendance_records", active_subject_id=subject["id"])
        with cols[2]:
            share = st.popover("Share enrollment", use_container_width=True)
            with share:
                token = db.create_enroll_token(subject["id"])
                url = _share_url(token, base_url)
                st.code(url, language="text")
                st.image(make_qr_png(url), caption="Scan to enrol", width=180)

    with st.expander("Comments"):
        comments = db.list_comments(subject["id"])
        for c in comments:
            st.markdown(
                f"**{c['author']}** "
                f"<span class='meta' style='color:#6b6b80;'>· {c['created_at']}</span>"
                f"<br/>{c['body']}",
                unsafe_allow_html=True,
            )
            st.markdown("---")
        with st.form(f"cmt_{subject['id']}"):
            body = st.text_area("Add a note for this subject", key=f"cmt_body_{subject['id']}")
            ok = st.form_submit_button("Post")
        if ok and body.strip():
            user = st.session_state.get("user") or {}
            author = user.get("name", "Anonymous")
            db.add_comment(subject["id"], author, body.strip())
            st.rerun()
