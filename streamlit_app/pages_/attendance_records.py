"""View attendance records for a subject."""
from __future__ import annotations

import pandas as pd
import streamlit as st

from db import database as db
from utils.session import navigate


def render() -> None:
    user = st.session_state.get("user")
    role = st.session_state.get("role")
    sid = st.session_state.get("active_subject_id")

    if not user or role != "teacher":
        navigate("teacher_login")
        return
    if not sid:
        navigate("teacher_dashboard")
        return

    subj = db.get_subject(sid)
    st.markdown(f"### Records · {subj['code']} — {subj['name']}")

    records = db.attendance_for_subject(sid)
    if not records:
        st.info("No attendance recorded yet for this subject.")
        if st.button("← Back"):
            navigate("teacher_dashboard")
        return

    df = pd.DataFrame(
        [{"Date": r["session_date"], "Roll": r["roll_no"], "Name": r["name"],
          "Method": r["method"],
          "Confidence": f"{r['confidence']:.2f}" if r["confidence"] is not None else "—",
          "Marked at": r["marked_at"]}
         for r in records]
    )
    st.dataframe(df, use_container_width=True, hide_index=True)

    csv = df.to_csv(index=False).encode("utf-8")
    st.download_button("Download CSV", csv,
                       file_name=f"attendance_{subj['code']}.csv", mime="text/csv")

    if st.button("← Back to dashboard"):
        navigate("teacher_dashboard")
