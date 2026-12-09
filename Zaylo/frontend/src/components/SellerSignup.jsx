
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./SellerAuth.css";
import { API_BASE_URL, getNetworkErrorMessage } from "../utils/api.js";

const SELLER_API = `${API_BASE_URL}/users/seller-register/`;

function SellerSignup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    business_name: "",
    business_type: "",
    gst_number: "",
    pan_number: "",
    store_name: "",
    categories: "",
    store_address: "",
    bank_account: "",
    ifsc_code: "",
  });

  const [storeLogo, setStoreLogo] = useState(null);
  const [panImage, setPanImage] = useState(null);
  const [documents, setDocuments] = useState([]);

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // =====================================
  // HANDLE INPUT CHANGES
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    if (
      ["name", "business_name", "store_name"].includes(name)
    ) {
      updatedValue = value.replace(/[^a-zA-Z ]/g, "");
    }

    if (name === "mobile") {
      updatedValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    if (name === "bank_account") {
      updatedValue = value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
    }

    if (name === "pan_number") {
      updatedValue = value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 10);
    }

    if (name === "ifsc_code") {
      updatedValue = value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 11);
    }

    if (name === "gst_number") {
      updatedValue = value.toUpperCase();
    }

    setForm((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    setMessage("");
  };

  // =====================================
  // FILE VALIDATION
  // =====================================

  const validateFile = (file, allowedTypes) => {
    if (!file) return true;

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    return allowedTypes.includes(extension);
  };

  // =====================================
  // GET BACKEND ERROR MESSAGE
  // =====================================

  const getErrorMessage = (data) => {
    if (!data) {
      return "Unable to submit registration. Please try again.";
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
      : "Please check the entered details and try again.";
  };

  // =====================================
  // HANDLE SELLER REGISTRATION
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (isSubmitting) return;

    try {
      // File validation
      if (
        !validateFile(panImage, ["jpg", "jpeg", "png"]) ||
        !validateFile(storeLogo, ["jpg", "jpeg", "png"])
      ) {
        setMessage(
          "PAN Card and Store Logo must be JPG, JPEG or PNG images."
        );
        return;
      }

      if (
        !documents.every((file) =>
          validateFile(file, ["pdf", "docx"])
        )
      ) {
        setMessage(
          "Verification documents must be PDF or DOCX files."
        );
        return;
      }

      // Validation patterns
      const nameRegex = /^[A-Za-z ]+$/;

      const emailRegex =
        /^[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9-]+(\.[A-Za-z]{2,})+$/;

      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

      // Name validation
      if (
        !nameRegex.test(form.name.trim()) ||
        !nameRegex.test(form.business_name.trim()) ||
        !nameRegex.test(form.store_name.trim())
      ) {
        setMessage("Names must contain alphabets only.");
        return;
      }

      // Email validation
      if (!emailRegex.test(form.email.trim())) {
        setMessage(
          "Enter a valid email address, for example name@gmail.com."
        );
        return;
      }

      // Mobile validation
      if (!/^[0-9]{10}$/.test(form.mobile)) {
        setMessage(
          "Mobile number must contain exactly 10 digits."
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

      // PAN validation
      if (!panRegex.test(form.pan_number)) {
        setMessage(
          "Enter a valid PAN number (example: ABCDE1234F)."
        );
        return;
      }

      // IFSC validation
      if (!ifscRegex.test(form.ifsc_code.trim())) {
        setMessage(
          "Enter a valid 11-character IFSC code (example: SBIN0001234)."
        );
        return;
      }

      // Bank account validation
      if (!/^[A-Z0-9]+$/.test(form.bank_account)) {
        setMessage(
          "Bank account number must contain uppercase letters and numbers only."
        );
        return;
      }

      // Required files validation
      if (!panImage || !storeLogo) {
        setMessage(
          "Please upload PAN Card Image and Store Logo."
        );
        return;
      }

      // =====================================
      // CREATE FORMDATA FOR DJANGO BACKEND
      // =====================================

      setIsSubmitting(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key === "email") {
          formData.append(key, value.trim().toLowerCase());
        } else if (typeof value === "string") {
          formData.append(key, value.trim());
        } else {
          formData.append(key, value);
        }
      });

      // Upload PAN image
      formData.append("pan_image", panImage);

      // Upload Store Logo
      formData.append("store_logo", storeLogo);

      // Upload multiple verification documents
      documents.forEach((file) => {
        formData.append("verification_documents", file);
      });

      // =====================================
      // SEND DATA TO DJANGO API
      // =====================================

      const response = await fetch(SELLER_API, {
        method: "POST",
        body: formData,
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
        "Your seller registration has been submitted successfully!\n\nYour account is currently Pending Admin Approval.\n\nYou can log in through the common Login page after Admin approval."
      );

      navigate("/login");

    } catch (error) {
      console.error("Seller registration error:", error);
      setMessage(
        getNetworkErrorMessage(
          error,
          "Unable to submit registration. Please try again."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================
  // SELLER REGISTRATION FORM
  // =====================================

  return (
    <div className="seller-auth-container">
      <form
        className="seller-auth-form"
        onSubmit={handleSubmit}
      >
        <h2>Seller Registration</h2>

        {/* PERSONAL DETAILS */}

        <h3>1. Personal Details</h3>

        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="mobile"
          type="tel"
          placeholder="Mobile Number"
          value={form.mobile}
          onChange={handleChange}
          maxLength={10}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {/* BUSINESS DETAILS */}

        <h3>2. Business Details</h3>

        <input
          name="business_name"
          placeholder="Business Name"
          value={form.business_name}
          onChange={handleChange}
          required
        />

        <select
          name="business_type"
          value={form.business_type}
          onChange={handleChange}
          required
        >
          <option value="">Select Business Type</option>
          <option value="Individual">Individual</option>
          <option value="Partnership">Partnership</option>
          <option value="Private Limited">
            Private Limited
          </option>
          <option value="LLP">LLP</option>
        </select>

        <input
          name="gst_number"
          placeholder="GST Number"
          value={form.gst_number}
          onChange={handleChange}
          required
        />

        <input
          name="pan_number"
          placeholder="PAN Card Number"
          value={form.pan_number}
          onChange={handleChange}
          maxLength={10}
          required
        />

        <label>Upload PAN Card Image</label>

        <input
          type="file"
          accept=".jpg,.jpeg,.png"
          onChange={(e) =>
            setPanImage(e.target.files[0] || null)
          }
          required
        />

        {/* STORE DETAILS */}

        <h3>3. Store Details</h3>

        <input
          name="store_name"
          placeholder="Store Name"
          value={form.store_name}
          onChange={handleChange}
          required
        />

        <label>Upload Store Logo</label>

        <input
          type="file"
          accept=".jpg,.jpeg,.png"
          onChange={(e) =>
            setStoreLogo(e.target.files[0] || null)
          }
          required
        />

        <input
          name="categories"
          placeholder="Product Categories"
          value={form.categories}
          onChange={handleChange}
          required
        />

        <textarea
          name="store_address"
          placeholder="Store Address"
          value={form.store_address}
          onChange={handleChange}
          required
        />

        {/* BANK DETAILS */}

        <h3>4. Bank Details</h3>

        <input
          name="bank_account"
          placeholder="Bank Account Number"
          value={form.bank_account}
          onChange={handleChange}
          required
        />

        <input
          name="ifsc_code"
          placeholder="IFSC Code"
          value={form.ifsc_code}
          onChange={handleChange}
          maxLength={11}
          required
        />

        {/* DOCUMENT UPLOAD */}

        <h3>5. Document Upload</h3>

        <label>
          Upload Required Verification Documents (Optional)
        </label>

        <input
          type="file"
          accept=".pdf,.docx"
          multiple
          onChange={(e) =>
            setDocuments(Array.from(e.target.files))
          }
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
            ? "Submitting..."
            : "Submit Registration"}
        </button>

        {/* COMMON LOGIN */}

        <p>
          Already registered?{" "}
          <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default SellerSignup;
