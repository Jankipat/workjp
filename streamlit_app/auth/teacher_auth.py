"""Teacher authentication portal — sign up & sign in."""
from __future__ import annotations

import re
import streamlit as st

from db import database as db
from utils.session import flash, navigate

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _valid_email(email: str) -> bool:
    return bool(EMAIL_RE.match(email or ""))


def render() -> None:
    st.markdown("<div class='hero'><h1>Teacher Portal</h1>"
                "<p>Sign in to manage subjects, attendance, and students.</p></div>",
                unsafe_allow_html=True)

    tab_login, tab_signup = st.tabs(["Sign In", "Create Account"])

    with tab_login:
        with st.form("teacher_login"):
            email = st.text_input("Email")
            password = st.text_input("Password", type="password")
            submitted = st.form_submit_button("Sign in")
        if submitted:
            user = db.authenticate_teacher(email, password)
            if user:
                st.session_state.user = user
                st.session_state.role = "teacher"
                flash("success", f"Welcome back, {user['name']}!")
                navigate("teacher_dashboard")
            else:
                st.error("Invalid email or password.")

    with tab_signup:
        with st.form("teacher_signup"):
            name = st.text_input("Full name")
            email = st.text_input("Email", key="signup_email")
            password = st.text_input("Password", type="password", key="signup_pw",
                                     help="At least 8 characters.")
            confirm = st.text_input("Confirm password", type="password")
            submitted = st.form_submit_button("Create account")
        if submitted:
            if not name.strip():
                st.error("Please enter your name.")
            elif not _valid_email(email):
                st.error("Please enter a valid email.")
            elif len(password) < 8:
                st.error("Password must be at least 8 characters.")
            elif password != confirm:
                st.error("Passwords do not match.")
            else:
                try:
                    tid = db.create_teacher(name, email, password)
                    user = {"id": tid, "name": name, "email": email.lower().strip()}
                    st.session_state.user = user
                    st.session_state.role = "teacher"
                    flash("success", "Account created — welcome!")
                    navigate("teacher_dashboard")
                except Exception as e:  # likely UNIQUE violation on email
                    st.error(f"Could not create account: {e}")

    if st.button("← Back to home"):
        navigate("home")
