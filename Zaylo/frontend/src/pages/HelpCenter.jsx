
import React, { useState } from "react";

import {
  Headphones,
  Search,
  ShoppingCart,
  RefreshCw,
  Package,
  CreditCard,
  UserRound,
  Gift,
  ArrowRight,
  ChevronRight,
  Mail,
  Phone,
  MessageCircle,
  Megaphone,
  Sparkles,
  X,
} from "lucide-react";

import "./HelpCenter.css";

// =====================================
// QUICK HELP TOPICS
// =====================================

const helpTopics = [
  {
    title: "Track Your Order",
    desc: "Know where your order is",
    icon: ShoppingCart,
    color: "green",
  },
  {
    title: "Returns & Refunds",
    desc: "Learn about our policy",
    icon: RefreshCw,
    color: "purple",
  },
  {
    title: "Shipping Info",
    desc: "Delivery timelines",
    icon: Package,
    color: "green",
  },
  {
    title: "Payment Help",
    desc: "Payment methods & more",
    icon: CreditCard,
    color: "purple",
  },
  {
    title: "Account Issues",
    desc: "Login & account help",
    icon: UserRound,
    color: "green",
  },
  {
    title: "Offers & Deals",
    desc: "Get the best deals",
    icon: Gift,
    color: "purple",
  },
];

// =====================================
// FAQ DATA
// =====================================

const faqs = [
  {
    question: "How can I track my order?",
    answer:
      "Once your order is confirmed, you can check its status from your account's order section. Tracking details will be available when your order is shipped.",
  },
  {
    question: "What is your return policy?",
    answer:
      "You can request a return for eligible products according to the return conditions shown on the product and order details pages.",
  },
  {
    question: "How do I apply a coupon code?",
    answer:
      "Enter your coupon code in the discount or promo code field during checkout and apply it before completing your payment.",
  },
  {
    question: "Can I change my order after placing it?",
    answer:
      "Order changes may depend on the current order status. Contact our support team as soon as possible for assistance.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Available payment methods will be displayed at checkout. Choose from the payment options supported for your order.",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "You can contact our support team using the email address or phone number displayed in the Contact Our Support Team section.",
  },
];

// =====================================
// HELP CENTER COMPONENT
// =====================================

function HelpCenter() {
  const [search, setSearch] = useState("");
  const [activeFaq, setActiveFaq] = useState(null);

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // Contact form states
  const [showContactForm, setShowContactForm] = useState(false);

  const [enquirySubject, setEnquirySubject] = useState("");
  const [enquiryType, setEnquiryType] = useState("General Enquiry");
  const [enquiryMessage, setEnquiryMessage] = useState("");

  // =====================================
  // GET LOGGED-IN USER DETAILS
  // =====================================

  const [currentUser] = useState(() => {
    try {
      return (
        JSON.parse(sessionStorage.getItem("zaylo_session")) || {}
      );
    } catch {
      return {};
    }
  });

  // =====================================
  // FILTER FAQ
  // =====================================

  const filteredFaqs = faqs.filter((faq) =>
    `${faq.question} ${faq.answer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // =====================================
  // NEWSLETTER SUBSCRIBE
  // =====================================

  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  };

  // =====================================
  // OPEN CONTACT FORM
  // =====================================

  const openContactForm = () => {
    setShowContactForm(true);
  };

  // =====================================
  // CLOSE CONTACT FORM
  // =====================================

  const closeContactForm = () => {
    setShowContactForm(false);
  };

  // =====================================
  // SUBMIT ENQUIRY
  // =====================================

  const handleEnquirySubmit = (e) => {
    e.preventDefault();

    if (!enquirySubject.trim() || !enquiryMessage.trim()) {
      alert("Please fill all enquiry details.");
      return;
    }

    if (!currentUser.id || !currentUser.email) {
      alert("Please login to submit your enquiry.");
      return;
    }

    // Backend API integration will be connected next.
    // This currently validates the form only.

    alert(
      "Your enquiry form is ready! Backend connection is pending."
    );

    setEnquirySubject("");
    setEnquiryType("General Enquiry");
    setEnquiryMessage("");

    setShowContactForm(false);
  };

  // =====================================
  // COMPONENT UI
  // =====================================

  return (
    <div className="help-page">

      {/* =================================
          CONTACT FORM POPUP
      ================================= */}

      {showContactForm && (
        <div
          className="contact-modal-overlay"
          onClick={closeContactForm}
        >
          <div
            className="contact-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* FORM HEADER */}

            <div className="contact-modal-header">

              <div>
                <span>ZAYLO CUSTOMER SUPPORT</span>

                <h2>Chat With Us</h2>

                <p>
                  Send your enquiry. Our team will assist you.
                </p>
              </div>

              <button
                type="button"
                onClick={closeContactForm}
                aria-label="Close contact form"
              >
                <X size={22} />
              </button>

            </div>

            {/* CONTACT FORM */}

            <form onSubmit={handleEnquirySubmit}>

              {/* CUSTOMER NAME */}

              <label>Your Name</label>

              <input
                type="text"
                value={currentUser.name || ""}
                placeholder="Login to view your name"
                readOnly
              />

              {/* CUSTOMER EMAIL */}

              <label>Email Address</label>

              <input
                type="email"
                value={currentUser.email || ""}
                placeholder="Login to view your email"
                readOnly
              />

              {/* ENQUIRY TYPE */}

              <label>Enquiry Type</label>

              <select
                value={enquiryType}
                onChange={(e) =>
                  setEnquiryType(e.target.value)
                }
              >
                <option value="General Enquiry">
                  General Enquiry
                </option>

                <option value="Order Related">
                  Order Related
                </option>

                <option value="Payment Issue">
                  Payment Issue
                </option>

                <option value="Return / Refund">
                  Return / Refund
                </option>

                <option value="Product Related">
                  Product Related
                </option>

                <option value="Delivery Issue">
                  Delivery Issue
                </option>

                <option value="Account Issue">
                  Account Issue
                </option>

                <option value="Other">
                  Other
                </option>
              </select>

              {/* SUBJECT */}

              <label>Subject</label>

              <input
                type="text"
                placeholder="Enter your enquiry subject"
                value={enquirySubject}
                onChange={(e) =>
                  setEnquirySubject(e.target.value)
                }
                required
              />

              {/* MESSAGE */}

              <label>Your Message</label>

              <textarea
                placeholder="Describe your enquiry..."
                value={enquiryMessage}
                onChange={(e) =>
                  setEnquiryMessage(e.target.value)
                }
                rows={5}
                required
              />

              {/* SUBMIT */}

              <button
                type="submit"
                className="contact-submit-btn"
              >
                Submit Request
                <ArrowRight size={18} />
              </button>

            </form>

          </div>
        </div>
      )}

      {/* =================================
          HERO SECTION
      ================================= */}

      <section className="help-hero">

        <div className="help-hero-content">

          <span className="help-label">
            <Headphones size={19} />
            Help Center
          </span>

          <h1>
            How can we <span>help</span> you?
          </h1>

          <p>
            Find answers, get support, and shop with confidence!
          </p>

          <form
            className="help-search"
            onSubmit={(e) => e.preventDefault()}
          >
            <Search size={22} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for help (e.g. return policy, order status...)"
            />

            <button type="submit">
              Search
            </button>

          </form>

        </div>

        <div className="help-hero-art">

          <div className="help-chat-bubble">
            We're here
            <br />
            to help!
          </div>

          <div className="help-agent-circle">
            <Headphones size={92} strokeWidth={1.4} />
            <span>Z</span>
          </div>

          <div className="help-floating-chat">
            <MessageCircle size={34} />
            <span>•••</span>
          </div>

          <Sparkles className="help-sparkle sparkle-one" />
          <Sparkles className="help-sparkle sparkle-two" />

        </div>

      </section>

      {/* =================================
          QUICK HELP
      ================================= */}

      <section className="help-section">

        <div className="help-section-heading">

          <h2>
            <i />
            Quick Help
          </h2>

          <a href="#help-faq">
            View all
            <ArrowRight size={16} />
          </a>

        </div>

        <div className="quick-help-grid">

          {helpTopics.map((item) => {

            const Icon = item.icon;

            return (
              <button
                type="button"
                className={`quick-help-card ${item.color}`}
                key={item.title}
                onClick={() => {
                  setSearch(item.title);

                  document
                    .getElementById("help-faq")
                    ?.scrollIntoView({
                      behavior: "smooth",
                    });
                }}
              >

                <Icon
                  className="quick-help-icon"
                  size={39}
                />

                <b>{item.title}</b>

                <small>{item.desc}</small>

                <span className="quick-help-arrow">
                  <ArrowRight size={17} />
                </span>

              </button>
            );
          })}

        </div>

      </section>

      {/* =================================
          FAQ + CONTACT
      ================================= */}

      <section
        className="help-main-grid"
        id="help-faq"
      >

        {/* FAQ SECTION */}

        <div className="help-faq-section">

          <div className="help-section-heading">

            <h2>
              <i />
              Frequently Asked Questions
            </h2>

            <span className="help-faq-count">
              {filteredFaqs.length} questions
            </span>

          </div>

          <div className="help-faq-list">

            {filteredFaqs.length ? (

              filteredFaqs.map((faq, index) => (

                <div
                  className={`help-faq-item ${
                    activeFaq === index ? "open" : ""
                  }`}
                  key={faq.question}
                >

                  <button
                    type="button"
                    onClick={() =>
                      setActiveFaq(
                        activeFaq === index ? null : index
                      )
                    }
                  >

                    <span>{faq.question}</span>

                    <ChevronRight size={19} />

                  </button>

                  {activeFaq === index && (
                    <p>{faq.answer}</p>
                  )}

                </div>

              ))

            ) : (

              <div className="help-no-results">

                <Search size={25} />

                <b>No matching questions found</b>

                <span>
                  Try searching with another keyword.
                </span>

              </div>

            )}

          </div>

        </div>

        {/* CONTACT SECTION */}

        <aside className="help-contact-card">

          <div className="help-contact-content">

            <span className="help-contact-label">
              Still need help?
            </span>

            <h2>Contact Our Support Team</h2>

            <p>
              We are happy to help you 24/7!
            </p>

            {/* EMAIL */}

            <a
              href="mailto:support@zaylope.com"
              className="help-contact-link"
            >

              <span className="contact-link-icon">
                <Mail size={21} />
              </span>

              <span>
                <b>Email Us</b>
                <small>support@zaylope.com</small>
              </span>

              <ChevronRight size={19} />

            </a>

            {/* PHONE */}

            <a
              href="tel:+919876543210"
              className="help-contact-link"
            >

              <span className="contact-link-icon">
                <Phone size={21} />
              </span>

              <span>
                <b>Call Us</b>
                <small>+91 98765 43210</small>
              </span>

              <ChevronRight size={19} />

            </a>

            {/* CHAT WITH US */}

            <button
              type="button"
              className="help-contact-link"
              onClick={openContactForm}
            >

              <span className="contact-link-icon">
                <MessageCircle size={21} />
              </span>

              <span>
                <b>Chat With Us</b>
                <small>Send us your enquiry</small>
              </span>

              <ChevronRight size={19} />

            </button>

          </div>

          {/* CONTACT ART */}

          <div className="help-contact-art">

            <div className="support-headset">
              <Headphones size={54} />
            </div>

            <div className="support-bag">
              Z
            </div>

            <Gift
              className="support-gift"
              size={48}
            />

            <Sparkles className="support-star" />

          </div>

        </aside>

      </section>

      {/* =================================
          NEWSLETTER
      ================================= */}

      <section className="help-newsletter">

        <div className="newsletter-intro">

          <span className="newsletter-megaphone">
            <Megaphone size={39} />
          </span>

          <div>

            <h2>Join Zaylo Family!</h2>

            <p>
              Get latest updates, new deals and exclusive offers.
            </p>

          </div>

        </div>

        <form
          className="newsletter-form"
          onSubmit={handleSubscribe}
        >

          <Mail size={19} />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
          />

          <button type="submit">
            {subscribed ? "Subscribed!" : "Subscribe"}
          </button>

        </form>

        <div className="newsletter-social">

          <b>Follow Us:</b>

          <span>f</span>
          <span>◎</span>
          <span>▶</span>
          <span>𝕏</span>

        </div>

      </section>

      {/* =================================
          FOOTER
      ================================= */}

      <footer className="help-footer">

        <span>
          © {new Date().getFullYear()} ZayloPe.
          All rights reserved.
        </span>

        <span>
          Made with care for your shopping experience
          <span className="footer-heart"> ♥</span>
        </span>

      </footer>

    </div>
  );
}

export default HelpCenter;
