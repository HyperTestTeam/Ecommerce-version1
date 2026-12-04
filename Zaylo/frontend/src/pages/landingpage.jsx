
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./landingpage.css";
import TrendingNow from "./TrendingNow";

const slides = [
  "/slide%201.png",
  "/slide%202.png",
  "/slide%203.png",
];

function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const categories = [
    { name: "Men's Fashion", image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=85", tag: "STYLE FOR HIM" },
    { name: "Women's Fashion", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85", tag: "DRESS COLLECTION" },
    { name: "Kids' Fashion", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85", tag: "LITTLE STYLES" },
    { name: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85", tag: "TECH PICKS" },
    { name: "Mobiles & Accessories", image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=85", tag: "SMART CHOICES" },
    { name: "Home & Kitchen", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=800&q=85", tag: "FOR YOUR HOME" },
    { name: "Beauty & Personal Care", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=85", tag: "BEAUTY PICKS" },
    { name: "Footwear", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85", tag: "STEP IN STYLE" },
  ];

  const moods = [
    { name: "Electronics", pieces: "30 PIECES", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85", className: "mood-electronics" },
    { name: "Fashion", pieces: "35 PIECES", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", className: "mood-fashion" },
    { name: "Home & Kitchen", pieces: "30 PIECES", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=85", className: "mood-home" },
    { name: "Beauty & Personal Care", pieces: "25 PIECES", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", className: "mood-beauty" },
    { name: "Footwear", pieces: "20 PIECES", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85", className: "mood-footwear" },
    { name: "Accessories", pieces: "20 PIECES", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85", className: "mood-accessories" },
    { name: "Grocery & Lifestyle", pieces: "20 PIECES", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85", className: "mood-grocery" },
    { name: "Sports & Fitness", pieces: "20 PIECES", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=85", className: "mood-sports" },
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
        <section
          className="hero"
          style={{ backgroundImage: `url("${slides[currentSlide]}")` }}
        >
          <div className="hero-copy">
            <div className="eyebrow">
              <i></i>EVERYDAY, THOUGHTFULLY FOUND
            </div>

            <h1>ZALYO</h1>
            <h2>Good things for every day.</h2>

            <div className="hero-buttons">
              <a href="#shop" className="zaylo-btn explore-unique">
                <span className="explore-btn-content">
                  <strong>Explore Collection</strong>
                </span>
                <span className="explore-btn-arrow">↗</span>
              </a>

              <a href="#categories" className="zaylo-btn browse-unique">
                <span className="browse-btn-icon">✳</span>
                <span className="browse-btn-text">Browse Categories</span>
                <span className="browse-btn-arrow">⟶</span>
              </a>
            </div>

            <small>✓ &nbsp;Secure shopping for your everyday essentials.</small>
          </div>

          <div className="slider-dots">
            {slides.map((slide, index) => (
              <button
                key={slide}
                className={currentSlide === index ? "active" : ""}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>

          <div className="hero-stamp">● &nbsp;Made for the everyday</div>
        </section>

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

        <section className="shop-mood-section">
          <div className="shop-mood-container">
            <div className="shop-mood-header">
              <div>
                <span className="shop-mood-label">SHOP BY MOOD</span>
                <h2>A little something for every corner</h2>
              </div>

              <a href="#categories" className="shop-mood-browse">
                Browse all <span>→</span>
              </a>
            </div>

            <div className="shop-mood-grid">
              {moods.map((mood) => (
                <a
                  href="#categories"
                  className={`mood-card ${mood.className}`}
                  key={mood.name}
                >
                  <img src={mood.image} alt={mood.name} loading="lazy" />
                  <div className="mood-card-overlay"></div>

                  <div className="mood-card-content">
                    <h3>{mood.name}</h3>
                    <p>{mood.pieces}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        <TrendingNow />

        <section className="shop-categories" id="categories">
          <div className="category-heading">
            <div>
              <span className="category-label">FIND YOUR FAVOURITES</span>
              <h2 className="categories-title">
                Shop by Category<span>.</span>
              </h2>
            </div>

            <Link to="/shop-all" className="category-view-all">
              View All <span>↗</span>
            </Link>
          </div>

          <div className="category-cards category-image-grid">
            {categories.map((item, index) => (
              <a href="#shop" className="category-image-card" key={index}>
                <div className="category-image-wrap">
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <span className="category-image-tag">{item.tag}</span>
                  <span className="category-image-arrow">↗</span>
                </div>

                <div className="category-image-info">
                  <h3>{item.name}</h3>
                  <span>EXPLORE COLLECTION</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default LandingPage;
