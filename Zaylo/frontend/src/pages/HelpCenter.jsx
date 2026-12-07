
import React, { useState } from "react";
import {
  Headphones, Search, ShoppingCart, RefreshCw, Package,
  CreditCard, UserRound, Gift, ArrowRight, ChevronRight,
  Mail, Phone, MessageCircle, Megaphone, Sparkles
} from "lucide-react";
import "./HelpCenter.css";

const helpTopics = [
  { title: "Track Your Order", desc: "Know where your order is", icon: ShoppingCart, color: "green" },
  { title: "Returns & Refunds", desc: "Learn about our policy", icon: RefreshCw, color: "purple" },
  { title: "Shipping Info", desc: "Delivery timelines", icon: Package, color: "green" },
  { title: "Payment Help", desc: "Payment methods & more", icon: CreditCard, color: "purple" },
  { title: "Account Issues", desc: "Login & account help", icon: UserRound, color: "green" },
  { title: "Offers & Deals", desc: "Get the best deals", icon: Gift, color: "purple" },
];

const faqs = [
  {
    question: "How can I track my order?",
    answer: "Once your order is confirmed, you can check its status from your account's order section. Tracking details will be available when your order is shipped."
  },
  {
    question: "What is your return policy?",
    answer: "You can request a return for eligible products according to the return conditions shown on the product and order details pages."
  },
  {
    question: "How do I apply a coupon code?",
    answer: "Enter your coupon code in the discount or promo code field during checkout and apply it before completing your payment."
  },
  {
    question: "Can I change my order after placing it?",
    answer: "Order changes may depend on the current order status. Contact our support team as soon as possible for assistance."
  },
  {
    question: "What payment methods do you accept?",
    answer: "Available payment methods will be displayed at checkout. Choose from the payment options supported for your order."
  },
  {
    question: "How can I contact customer support?",
    answer: "You can contact our support team using the email address or phone number displayed in the Contact Our Support Team section."
  },
];

function HelpCenter() {
  const [search, setSearch] = useState("");
  const [activeFaq, setActiveFaq] = useState(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const filteredFaqs = faqs.filter((faq) =>
    `${faq.question} ${faq.answer}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="help-page">

      {/* HERO */}
      <section className="help-hero">
        <div className="help-hero-content">
          <span className="help-label">
            <Headphones size={19} /> Help Center
          </span>

          <h1>
            How can we <span>help</span> you?
          </h1>

          <p>Find answers, get support, and shop with confidence!</p>

          <form className="help-search" onSubmit={(e) => e.preventDefault()}>
            <Search size={22} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for help (e.g. return policy, order status...)"
            />
            <button type="submit">Search</button>
          </form>
        </div>

        <div className="help-hero-art">
          <div className="help-chat-bubble">We're here<br />to help!</div>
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

      {/* QUICK HELP */}
      <section className="help-section">
        <div className="help-section-heading">
          <h2><i /> Quick Help</h2>
          <a href="#help-faq">View all <ArrowRight size={16} /></a>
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
                  document.getElementById("help-faq")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <Icon className="quick-help-icon" size={39} />
                <b>{item.title}</b>
                <small>{item.desc}</small>
                <span className="quick-help-arrow"><ArrowRight size={17} /></span>
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQ + CONTACT */}
      <section className="help-main-grid" id="help-faq">
        <div className="help-faq-section">
          <div className="help-section-heading">
            <h2><i /> Frequently Asked Questions</h2>
            <span className="help-faq-count">{filteredFaqs.length} questions</span>
          </div>

          <div className="help-faq-list">
            {filteredFaqs.length ? filteredFaqs.map((faq, index) => (
              <div className={`help-faq-item ${activeFaq === index ? "open" : ""}`} key={faq.question}>
                <button
                  type="button"
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                >
                  <span>{faq.question}</span>
                  <ChevronRight size={19} />
                </button>
                {activeFaq === index && (
                  <p>{faq.answer}</p>
                )}
              </div>
            )) : (
              <div className="help-no-results">
                <Search size={25} />
                <b>No matching questions found</b>
                <span>Try searching with another keyword.</span>
              </div>
            )}
          </div>
        </div>

        <aside className="help-contact-card">
          <div className="help-contact-content">
            <span className="help-contact-label">Still need help?</span>
            <h2>Contact Our Support Team</h2>
            <p>We are happy to help you 24/7!</p>

            <a href="mailto:support@zaylope.com" className="help-contact-link">
              <span className="contact-link-icon"><Mail size={21} /></span>
              <span><b>Email Us</b><small>support@zaylope.com</small></span>
              <ChevronRight size={19} />
            </a>

            <a href="tel:+919876543210" className="help-contact-link">
              <span className="contact-link-icon"><Phone size={21} /></span>
              <span><b>Call Us</b><small>+91 98765 43210</small></span>
              <ChevronRight size={19} />
            </a>

            <a href="mailto:support@zaylope.com?subject=Live%20Chat%20Request" className="help-contact-link">
              <span className="contact-link-icon"><MessageCircle size={21} /></span>
              <span><b>Live Chat</b><small>Chat with us instantly</small></span>
              <ChevronRight size={19} />
            </a>
          </div>

          <div className="help-contact-art">
            <div className="support-headset"><Headphones size={54} /></div>
            <div className="support-bag">Z</div>
            <Gift className="support-gift" size={48} />
            <Sparkles className="support-star" />
          </div>
        </aside>
      </section>

      {/* NEWSLETTER */}
      <section className="help-newsletter">
        <div className="newsletter-intro">
          <span className="newsletter-megaphone"><Megaphone size={39} /></span>
          <div>
            <h2>Join Zaylo Family!</h2>
            <p>Get latest updates, new deals and exclusive offers.</p>
          </div>
        </div>

        <form className="newsletter-form" onSubmit={handleSubscribe}>
          <Mail size={19} />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
          />
          <button type="submit">{subscribed ? "Subscribed!" : "Subscribe"}</button>
        </form>

        <div className="newsletter-social">
          <b>Follow Us:</b>
          <span>f</span>
          <span>◎</span>
          <span>▶</span>
          <span>𝕏</span>
        </div>
      </section>

      <footer className="help-footer">
        <span>© {new Date().getFullYear()} ZayloPe. All rights reserved.</span>
        <span>Made with care for your shopping experience <span className="footer-heart">♥</span></span>
      </footer>

    </div>
  );
}

export default HelpCenter;
