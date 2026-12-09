
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  LockKeyhole,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import "./LoginPage.css";

const API_URL = "https://ecommerce-version1-8.onrender.com/api/users/login/";

export default function LoginPage({ onSignin, onBack, notice }) {
  const navigate = useNavigate();
  const location = useLocation();

  const signupEmail = location.state?.email || "";
  const signupNotice = location.state?.notice || "";

  const [formData, setFormData] = useState({
    email: signupEmail,
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const successNotice = signupNotice || notice || "";

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // LOGIN SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      // READ RESPONSE AS TEXT
      const responseText = await response.text();

      let data;

      // PARSE JSON RESPONSE
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error(
          "Backend returned non-JSON response:",
          responseText
        );

        throw new Error(
          `Backend returned an HTML or invalid response. HTTP Status: ${response.status}. Check Django terminal.`
        );
      }

      console.log("Login API Status:", response.status);
      console.log("Login API Response:", data);

      // BACKEND ERROR
      if (!response.ok) {
        console.error(
          "========== BACKEND LOGIN DEBUG ERROR =========="
        );

        console.error("HTTP Status:", response.status);
        console.error("Error:", data.error);
        console.error("Debug Error:", data.debug_error);
        console.error("Full Backend Response:", data);

        console.error(
          "==============================================="
        );

        throw new Error(
          data.debug_error ||
          data.error ||
          data.detail ||
          data.message ||
          "Login failed. Please try again."
        );
      }

      // VALIDATE USER RESPONSE
      if (
        !data.user ||
        !data.user.id ||
        !data.user.email ||
        !data.user.role
      ) {
        throw new Error(
          "Invalid login response. User details are missing."
        );
      }

      // VALIDATE JWT TOKENS
      if (!data.access || !data.refresh) {
        throw new Error(
          "JWT tokens were not received. Please check Django login API."
        );
      }

      const role = data.user.role.toLowerCase();

      if (!["admin", "customer"].includes(role)) {
        throw new Error(
          "Invalid account role. Please contact administrator."
        );
      }

      // AUTHENTICATED USER
      const authenticatedUser = {
        id: data.user.id,
        name: data.user.name || "",
        email: data.user.email,
        role: role,
        access: data.access,
        refresh: data.refresh,
      };

      if (typeof onSignin !== "function") {
        throw new Error(
          "Login session handler is not configured in App.jsx."
        );
      }

      // SAVE LOGIN SESSION
      onSignin(authenticatedUser);

      // ROLE BASED NAVIGATION
      if (role === "admin") {
        navigate("/admin", {
          replace: true,
        });
      } else {
        navigate("/home", {
          replace: true,
        });
      }

    } catch (err) {
      console.error("Login error:", err);

      if (
        err instanceof TypeError &&
        err.message.toLowerCase().includes("fetch")
      ) {
        setError(
          "Cannot connect to server. Please make sure Django backend is running."
        );
      } else {
        setError(
          err.message || "Login failed. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen auth-existing">

      {/* TOP NAVIGATION */}
      <div className="auth-top">

        <div className="brand">
          <div className="brand-symbol">
            <Sparkles size={19} />
          </div>
          ZAYLO
        </div>

        <button
          type="button"
          className="back-button"
          onClick={onBack || (() => navigate("/"))}
        >
          <ArrowLeft size={15} />
          Back
        </button>

      </div>

      {/* MAIN LAYOUT */}
      <div className="auth-layout">

        {/* LEFT STORY SECTION */}
        <div className="auth-story">

          <div className="story-chip">
            <span className="chip-dot"></span>
            WELCOME TO ZAYLO
          </div>

          <h1>
            Your Style.
            <br />
            Your <em>Journey.</em>
          </h1>

          <p>
            Discover your favourite styles, explore new collections
            and enjoy a seamless shopping experience with ZAYLO.
          </p>

          <div className="story-points">

            <span>
              <CheckCircle2 size={16} />
              Exclusive fashion collections
            </span>

            <span>
              <CheckCircle2 size={16} />
              Easy and secure shopping
            </span>

            <span>
              <CheckCircle2 size={16} />
              Your favourite products in one place
            </span>

          </div>

          <div className="auth-decoration">

            <div className="deco-big">Z</div>

            <div className="deco-small">
              STYLE
              <br />
              <span>YOUR WAY</span>
            </div>

          </div>

        </div>

        {/* LOGIN CARD */}
        <div className="auth-card">

          {/* CARD HEADING */}
          <div className="auth-card-head">

            <div className="auth-card-title">

              <div className="auth-title-row">

                <div className="auth-icon">
                  <ShieldCheck size={27} strokeWidth={2} />
                </div>

                <h2>Welcome Back!</h2>

              </div>

            </div>

          </div>

          {/* DESCRIPTION */}
          <p className="auth-description">
            Login to continue your shopping journey.
          </p>

          {/* LOGIN FORM */}
          <form
            className="auth-form"
            onSubmit={handleSubmit}
          >

            {/* EMAIL */}
            <label className="field-label">
              EMAIL ADDRESS
            </label>

            <div className="input-wrap">

              <Mail size={17} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />

            </div>

            {/* PASSWORD */}
            <label className="field-label">
              PASSWORD
            </label>

            <div className="input-wrap">

              <LockKeyhole size={17} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="reveal-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="inline-error">
                {error}
              </div>
            )}

            {/* SUCCESS NOTICE */}
            {successNotice && (
              <div className="inline-notice">
                {successNotice}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >

              <span>
                {loading ? "Logging in..." : "Login"}
              </span>

              {loading ? (
                <span className="signup-loader">...</span>
              ) : (
                <ArrowRight size={19} />
              )}

            </button>

          </form>

          {/* FOOTER */}
          <div className="auth-foot">

            <span>Don't have an account?</span>

            <button
              type="button"
              onClick={() => navigate("/signup")}
            >
              Create Account
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}
