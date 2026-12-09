
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./SellerAuth.css";
import { API_BASE_URL, getNetworkErrorMessage } from "../utils/api.js";

const AFFILIATE_API = `${API_BASE_URL}/users/affiliate-register/`;

function AffiliateSignup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    password: "",
    confirm_password: "",
    social_media: "",
  });

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // =====================================
  // HANDLE INPUT CHANGES
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (name === "name") {
      updatedValue = value.replace(/[^a-zA-Z ]/g, "");
    }

    if (name === "phone") {
      updatedValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    if (name === "age") {
      updatedValue = value.replace(/[^0-9]/g, "").slice(0, 3);
    }

    setForm((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setMessage("");
  };

  // =====================================
  // BACKEND ERROR MESSAGE
  // =====================================

  const getErrorMessage = (data) => {
    if (!data) {
      return "Unable to register. Please try again.";
    }

    if (typeof data === "string") {
      return data;
    }

    if (data.message) {
      return data.message;
    }

    if (data.detail) {
      return data.detail;
    }

    const firstError = Object.values(data).flat(Infinity)[0];

    return typeof firstError === "string"
      ? firstError
      : "Please check your entered details.";
  };

  // =====================================
  // HANDLE AFFILIATE REGISTRATION
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (isSubmitting) return;

    try {
      const emailRegex =
        /^[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9-]+(\.[A-Za-z]{2,})+$/;

      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

      // Name validation
      if (!/^[A-Za-z ]+$/.test(form.name.trim())) {
        setMessage("Name must contain alphabets only.");
        return;
      }

      // Email validation
      if (!emailRegex.test(form.email.trim())) {
        setMessage(
          "Enter a valid email address, for example name@gmail.com."
        );
        return;
      }

      // Phone validation
      if (!/^[0-9]{10}$/.test(form.phone)) {
        setMessage("Enter a valid 10-digit phone number.");
        return;
      }

      // Age validation
      const age = Number(form.age);

      if (!/^[0-9]+$/.test(form.age) || age < 18 || age > 100) {
        setMessage(
          "Affiliate age must be between 18 and 100 years."
        );
        return;
      }

      // Password validation
      if (!passwordRegex.test(form.password)) {
        setMessage(
          "Password must contain at least 8 characters, uppercase, lowercase, a number and a special character."
        );
        return;
      }

      // Confirm password validation
      if (form.password !== form.confirm_password) {
        setMessage("Passwords do not match.");
        return;
      }

      // =====================================
      // SEND DATA TO DJANGO BACKEND
      // =====================================

      setIsSubmitting(true);

      const affiliateData = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone,
        age: age,
        password: form.password,
        confirm_password: form.confirm_password,
        social_media: form.social_media.trim(),
      };

      const response = await fetch(AFFILIATE_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(affiliateData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setMessage(getErrorMessage(data));
        return;
      }

      // =====================================
      // REGISTRATION SUCCESS
      // =====================================

      alert(
        "Affiliate registration successful!\n\nYour account has been submitted for Admin review.\n\nYour account is currently Pending Approval. Please use the common Login page after approval."
      );

      navigate("/login");

    } catch (error) {
      console.error("Affiliate registration error:", error);
      setMessage(
        getNetworkErrorMessage(error, "Unable to register. Please try again.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================
  // AFFILIATE REGISTRATION FORM
  // =====================================

  return (
    <div className="seller-auth-container">

      <form
        className="seller-auth-form"
        onSubmit={handleSubmit}
      >

        <h2>Affiliate Registration</h2>

        <p>Create your affiliate account</p>

        {/* FULL NAME */}

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        {/* EMAIL */}

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={form.email}
          onChange={handleChange}
          required
        />

        {/* PHONE */}

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={form.phone}
          onChange={handleChange}
          inputMode="numeric"
          maxLength={10}
          required
        />

        {/* AGE */}

        <input
          type="number"
          name="age"
          placeholder="Age"
          value={form.age}
          onChange={handleChange}
          inputMode="numeric"
          min="18"
          max="100"
          required
        />

        {/* PASSWORD */}

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {/* CONFIRM PASSWORD */}

        <input
          type="password"
          name="confirm_password"
          placeholder="Confirm Password"
          value={form.confirm_password}
          onChange={handleChange}
          required
        />

        {/* SOCIAL MEDIA */}

        <input
          type="text"
          name="social_media"
          placeholder="Social Media Profile (Optional)"
          value={form.social_media}
          onChange={handleChange}
        />

        {/* ERROR MESSAGE */}

        {message && (
          <p
            style={{
              color: "red",
              fontSize: "14px",
              marginTop: "10px",
            }}
          >
            {message}
          </p>
        )}

        {/* SUBMIT BUTTON */}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Creating Account..."
            : "Create Affiliate Account"}
        </button>

        {/* COMMON LOGIN LINK */}

        <p>
          Already registered?{" "}
          <Link to="/login">Login</Link>
        </p>

      </form>
    </div>
  );
}

export default AffiliateSignup;
