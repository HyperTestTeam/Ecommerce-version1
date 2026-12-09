import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  UserPlus,
} from "lucide-react";

import "./SignupPage.css";

const API_URL = "https://ecommerce-version1-8.onrender.com/api/users/register/";

export default function SignupPage({ onSignup, onBack, notice }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    // Full name validation
    if (!name) {
      setError("Please enter your full name.");
      return;
    }

    // Email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Phone validation
    if (!/^[0-9]{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    // Password validation
    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // Send registration data to Django backend
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          gender: formData.gender,
          password: formData.password,
        }),
      });

      const data = await response.json();

      // Handle backend errors
      if (!response.ok) {
        const errorMessage = data.error || data.detail;

        if (Array.isArray(errorMessage)) {
          throw new Error(errorMessage.join(" "));
        }

        if (typeof errorMessage === "string") {
          throw new Error(errorMessage);
        }

        throw new Error(
          "Registration failed. Please check your details and try again."
        );
      }

      // Registration successful
      // Navigate to Login Page and pass registered email
      navigate("/login", {
        replace: true,
        state: {
          notice: "Account created successfully. Please login.",
          email: email,
        },
      });

    } catch (err) {
      if (err instanceof TypeError) {
        setError(
          "Cannot connect to server. Please make sure Django backend is running."
        );
      } else {
        setError(
          err.message || "Registration failed. Please try again."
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
            JOIN THE ZAYLO COMMUNITY
          </div>

          <h1>
            Discover Your.
            <br />
            <em>Own Style.</em>
          </h1>

          <p>
            Create your ZAYLO account and explore your favourite
            collections, discover new trends and enjoy shopping
            with ease.
          </p>

          <div className="story-points">
            <span>
              <CheckCircle2 size={16} />
              Explore exclusive collections
            </span>

            <span>
              <CheckCircle2 size={16} />
              Save your favourite products
            </span>

            <span>
              <CheckCircle2 size={16} />
              Enjoy a seamless shopping journey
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

        {/* SIGNUP CARD */}

        <div className="auth-card">

          <div className="auth-card-head">
            <div className="auth-card-title">

              <div className="auth-title-row">
                <div className="auth-icon">
                  <UserPlus size={27} strokeWidth={2} />
                </div>

                <h2>Create Account</h2>
              </div>

            </div>
          </div>

          <p className="auth-description">
            Create your account to start your shopping journey.
          </p>

          {/* SIGNUP FORM */}

          <form className="auth-form" onSubmit={handleSubmit}>

            {/* FULL NAME */}

            <label className="field-label">FULL NAME</label>

            <div className="input-wrap">
              <UserRound size={17} />

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            {/* EMAIL */}

            <label className="field-label">EMAIL ADDRESS</label>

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

            {/* PHONE */}

            <label className="field-label">PHONE NUMBER</label>

            <div className="input-wrap">
              <Phone size={17} />

              <input
                type="tel"
                name="phone"
                placeholder="Enter 10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                maxLength={10}
                autoComplete="tel"
                required
              />
            </div>

            {/* GENDER */}

            <label className="field-label">
              GENDER <span>(OPTIONAL)</span>
            </label>

            <div className="input-wrap">
              <UserRound size={17} />

              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">
                  Prefer not to say
                </option>
              </select>
            </div>

            {/* PASSWORD */}

            <label className="field-label">PASSWORD</label>

            <div className="input-wrap">
              <LockKeyhole size={17} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="reveal-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {/* CONFIRM PASSWORD */}

            <label className="field-label">CONFIRM PASSWORD</label>

            <div className="input-wrap">
              <LockKeyhole size={17} />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="reveal-btn"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>

            {/* ERROR */}

            {error && (
              <div className="inline-error">
                {error}
              </div>
            )}

            {/* NOTICE */}

            {notice && (
              <div className="inline-notice">
                {notice}
              </div>
            )}

            {/* SIGNUP BUTTON */}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              <span>
                {loading ? "Creating Account..." : "Create Account"}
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
            <span>Already have an account?</span>

            <button
              type="button"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          
            

          </div>

        </div>

      </div>
    </div>
  );
}