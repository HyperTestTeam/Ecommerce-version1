
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./landingpage.css";
import TrendingNow from "./TrendingNow";

const slides = [
  "/slide%201.png",
  "/slide%202.png",
  "/slide%203.png",
];

function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const navigate = useNavigate();

  // All landing page navigation buttons go to Login
  const goToLogin = () => {
    navigate("/login");
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const categories = [
    {
      name: "Men's Fashion",
      image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=85",
      tag: "STYLE FOR HIM",
    },
    {
      name: "Women's Fashion",
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
      tag: "DRESS COLLECTION",
    },
    {
      name: "Kids' Fashion",
      image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85",
      tag: "LITTLE STYLES",
    },
    {
      name: "Electronics",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85",
      tag: "TECH PICKS",
    },
    {
      name: "Mobiles & Accessories",
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=85",
      tag: "SMART CHOICES",
    },
    {
      name: "Home & Kitchen",
      image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=85",
      tag: "FOR YOUR HOME",
    },
    {
      name: "Beauty & Personal Care",
      image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85",
      tag: "BEAUTY PICKS",
    },
    {
      name: "Footwear",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85",
      tag: "STEP IN STYLE",
    },
  ];

  const moods = [
    {
      name: "Electronics",
      pieces: "30 PIECES",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85",
      className: "mood-electronics",
    },
    {
      name: "Fashion",
      pieces: "35 PIECES",
      image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
      className: "mood-fashion",
    },
    {
      name: "Home & Kitchen",
      pieces: "30 PIECES",
      image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=85",
      className: "mood-home",
    },
    {
      name: "Beauty & Personal Care",
      pieces: "25 PIECES",
      image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85",
      className: "mood-beauty",
    },
    {
      name: "Footwear",
      pieces: "20 PIECES",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
      className: "mood-footwear",
    },
    {
      name: "Accessories",
      pieces: "20 PIECES",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
      className: "mood-accessories",
    },
    {
      name: "Grocery & Lifestyle",
      pieces: "20 PIECES",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85",
      className: "mood-grocery",
    },
    {
      name: "Sports & Fitness",
      pieces: "20 PIECES",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85",
      className: "mood-sports",
    },
  ];

  const benefits = [
    { icon: "🚚", title: "Free Shipping", subtitle: "On orders over ₹999" },
    { icon: "💳", title: "Secure Payments", subtitle: "100% secure checkout" },
    { icon: "↺", title: "Easy Returns", subtitle: "Hassle-free returns" },
    { icon: "🎧", title: "24/7 Support", subtitle: "We're here to help" },
  ];

  return (
    <div className="home-page">
      <main>

        {/* HERO SECTION */}

        <section
          className="hero"
          style={{
            backgroundImage: `url("${slides[currentSlide]}")`,
          }}
        >
          <div className="hero-copy">

            <div className="eyebrow">
              <i></i>
              EVERYDAY, THOUGHTFULLY FOUND
            </div>

            <h1>ZAYLO</h1>

            <h2>Good things for every day.</h2>

            <div className="hero-buttons">

              <button
                type="button"
                className="zaylo-btn explore-unique"
                onClick={goToLogin}
              >
                <span className="explore-btn-content">
                  <strong>Explore Collection</strong>
                </span>

                <span className="explore-btn-arrow">↗</span>
              </button>

              <button
                type="button"
                className="zaylo-btn browse-unique"
                onClick={goToLogin}
              >
                <span className="browse-btn-icon">✳</span>

                <span className="browse-btn-text">
                  Browse Categories
                </span>

                <span className="browse-btn-arrow">⟶</span>
              </button>

            </div>

            <small>
              ✓ &nbsp;Secure shopping for your everyday essentials.
            </small>

          </div>

          {/* SLIDER DOTS */}

          <div className="slider-dots">
            {slides.map((slide, index) => (
              <button
                key={slide}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                className={currentSlide === index ? "active" : ""}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>


        </section>

        {/* BENEFITS BAR */}

        <section className="benefits-bar" id="shop">

          {benefits.map((item, index) => (
            <div className="benefit-wrapper" key={index}>

              <div className="benefit-item">

                <div className={`benefit-icon ${index === 1 ? "green" : ""}`}>
                  {item.icon}
                </div>

                <div className="benefit-text">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                </div>

              </div>

              {index < benefits.length - 1 && (
                <div className="chain-link-horizontal"></div>
              )}

            </div>
          ))}

        </section>

        {/* SHOP BY MOOD */}

        <section className="shop-mood-section">

          <div className="shop-mood-container">

            <div className="shop-mood-header">

              <div>
                <span className="shop-mood-label">
                  SHOP BY MOOD
                </span>

                <h2>A little something for every corner</h2>
              </div>

              <button
                type="button"
                className="shop-mood-browse"
                onClick={goToLogin}
              >
                Browse all <span>→</span>
              </button>

            </div>

            <div className="shop-mood-grid">

              {moods.map((mood) => (
                <button
                  type="button"
                  className={`mood-card ${mood.className}`}
                  key={mood.name}
                  onClick={goToLogin}
                >

                  <img
                    src={mood.image}
                    alt={mood.name}
                    loading="lazy"
                  />

                  <div className="mood-card-overlay"></div>

                  <div className="mood-card-content">
                    <h3>{mood.name}</h3>
                    <p>{mood.pieces}</p>
                  </div>

                </button>
              ))}

            </div>

          </div>

        </section>

        {/* TRENDING PRODUCTS */}

        <TrendingNow />

        {/* SHOP BY CATEGORY */}

        <section className="shop-categories" id="categories">

          <div className="category-heading">

            <div>
              <span className="category-label">
                FIND YOUR FAVOURITES
              </span>

              <h2 className="categories-title">
                Shop by Category<span>.</span>
              </h2>
            </div>

            <button
              type="button"
              className="category-view-all"
              onClick={goToLogin}
            >
              View All <span>↗</span>
            </button>

          </div>

          <div className="category-cards category-image-grid">

            {categories.map((item, index) => (
              <button
                type="button"
                className="category-image-card"
                key={index}
                onClick={goToLogin}
              >

                <div className="category-image-wrap">

                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                  />

                  <span className="category-image-tag">
                    {item.tag}
                  </span>

                  <span className="category-image-arrow">
                    ↗
                  </span>

                </div>

                <div className="category-image-info">
                  <h3>{item.name}</h3>
                  <span>EXPLORE COLLECTION</span>
                </div>

              </button>
            ))}

          </div>

        </section>

      </main>
    </div>
  );
}

export default LandingPage;
