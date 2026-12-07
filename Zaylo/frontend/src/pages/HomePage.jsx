
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  Heart,
  UserRound,
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  LogOut,
  Menu,
  Tag,
} from "lucide-react";

import "./HomePage.css";

function Home({ user, onLogout }) {
  const navigate = useNavigate();

  const categories = [
    {
      name: "Women",
      description: "Discover your everyday style",
      className: "women-category",
    },
    {
      name: "Men",
      description: "Style that speaks for you",
      className: "men-category",
    },
    {
      name: "Accessories",
      description: "Complete your look",
      className: "accessories-category",
    },
  ];

  return (
    <div className="zaylo-home">

      {/* NAVBAR */}
      <header className="zaylo-navbar">

        <Link to="/home" className="zaylo-logo">
          ZAYLO<span>.</span>
        </Link>

        <nav className="zaylo-nav-links">
          <Link to="/home" className="active">Home</Link>
          <Link to="/shop">Shop All</Link>
          <a href="#categories">Categories</a>
          <a href="#trending">Trending</a>
          <a href="#about">About</a>
        </nav>

        <div className="zaylo-nav-actions">

          <button
            className="nav-icon"
            aria-label="Search products"
            onClick={() => navigate("/shop")}
          >
            <Search />
          </button>

          <button
            className="nav-icon"
            aria-label="Wishlist"
            onClick={() => navigate("/login")}
          >
            <Heart />
          </button>

          <button
            className="nav-icon"
            aria-label="Shopping bag"
            onClick={() => navigate("/shop")}
          >
            <ShoppingBag />
          </button>

          {user ? (
            <div className="zaylo-user-menu">
              <UserRound size={18} />
              <span>{user.name || "My Account"}</span>

              <button onClick={onLogout} title="Logout">
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <>
              <button
                className="nav-login"
                onClick={() => navigate("/login")}
              >
                Login
              </button>

              <button
                className="nav-register"
                onClick={() => navigate("/signup")}
              >
                Register
              </button>
            </>
          )}

        </div>

      </header>

      {/* WELCOME BAR */}
      <div className="zaylo-welcome-bar">
        <Sparkles size={16} />
        <span>
          Welcome to ZAYLO{user?.name ? `, ${user.name}` : ""}!
          Discover your favourite styles.
        </span>
      </div>

      {/* HERO */}
      <section className="zaylo-home-hero">

        <div className="zaylo-hero-content">

          <span className="zaylo-eyebrow">
            <Sparkles size={16} />
            YOUR STYLE. YOUR STORY.
          </span>

          <h1>
            Fashion That
            <br />
            <span>Feels Like You.</span>
          </h1>

          <p>
            Discover the latest trends, explore beautiful
            collections and find styles that express who you are.
          </p>

          <div className="zaylo-hero-buttons">

            <button
              className="zaylo-primary-btn"
              onClick={() => navigate("/shop")}
            >
              Shop All
              <ArrowRight size={19} />
            </button>

            <button
              className="zaylo-outline-btn"
              onClick={() => navigate("/shop")}
            >
              Explore Collection
            </button>

          </div>

          <div className="zaylo-hero-info">
            <div>
              <strong>200+</strong>
              <span>Products</span>
            </div>

            <div>
              <strong>New</strong>
              <span>Collections</span>
            </div>

            <div>
              <strong>Everyday</strong>
              <span>Fashion</span>
            </div>
          </div>

        </div>

        <div className="zaylo-hero-visual">

          <div className="zaylo-hero-circle">
            <div className="zaylo-fashion-placeholder">
              <ShoppingBag size={75} strokeWidth={1.2} />
              <h2>STYLE</h2>
              <span>YOUR WAY</span>
            </div>
          </div>

          <div className="zaylo-floating-label">
            <Sparkles size={20} />
            <div>
              <strong>Find Your Style</strong>
              <span>Made for your everyday</span>
            </div>
          </div>

          <div className="zaylo-floating-tag">
            <Tag size={17} />
            New Arrivals
          </div>

        </div>

      </section>

      {/* BENEFITS */}
      <section className="zaylo-benefits">

        <div className="zaylo-benefit-item">
          <Truck />
          <div>
            <strong>Easy Shopping</strong>
            <span>Simple shopping experience</span>
          </div>
        </div>

        <div className="zaylo-benefit-item">
          <ShieldCheck />
          <div>
            <strong>Secure Shopping</strong>
            <span>Shop with confidence</span>
          </div>
        </div>

        <div className="zaylo-benefit-item">
          <Headphones />
          <div>
            <strong>Customer Support</strong>
            <span>We're here to help</span>
          </div>
        </div>

      </section>

      {/* CATEGORIES */}
      <section className="zaylo-category-section" id="categories">

        <div className="zaylo-section-heading">
          <div>
            <span>EXPLORE YOUR STYLE</span>
            <h2>Shop by Category</h2>
            <p>Find something that matches your personality.</p>
          </div>

          <button onClick={() => navigate("/shop")}>
            View All <ArrowRight size={18} />
          </button>
        </div>

        <div className="zaylo-category-grid">

          {categories.map((category, index) => (
            <button
              key={category.name}
              className={`zaylo-category-card ${category.className}`}
              onClick={() =>
                navigate(
                  `/shop?category=${encodeURIComponent(category.name)}`
                )
              }
            >
              <span className="category-number">
                0{index + 1}
              </span>

              <div className="category-card-bottom">
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <span className="category-arrow">
                  <ArrowRight size={20} />
                </span>
              </div>
            </button>
          ))}

        </div>

      </section>

      {/* TRENDING */}
      <section className="zaylo-trending-section" id="trending">

        <div className="trending-content">
          <span>WHAT'S POPULAR</span>
          <h2>Trending Now</h2>
          <p>
            Explore popular styles and discover your next favourite look.
          </p>

          <button
            className="zaylo-primary-btn"
            onClick={() => navigate("/shop")}
          >
            Explore Products
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="trending-decoration">
          <Sparkles size={75} strokeWidth={1} />
          <span>DISCOVER MORE</span>
        </div>

      </section>

      {/* FOOTER */}
      <footer className="zaylo-home-footer" id="about">

        <div className="footer-main">

          <div>
            <Link to="/home" className="zaylo-logo">
              ZAYLO<span>.</span>
            </Link>

            <p>
              Discover your style. Express yourself.
              Fashion that feels like you.
            </p>
          </div>

          <div className="footer-links">
            <strong>Quick Links</strong>
            <Link to="/home">Home</Link>
            <Link to="/shop">Shop All</Link>
            <Link to="/login">Login</Link>
            <Link to="/signup">Register</Link>
          </div>

          <div className="footer-links">
            <strong>Explore</strong>
            <a href="#categories">Categories</a>
            <a href="#trending">Trending</a>
            <a href="#about">About ZAYLO</a>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 ZAYLO. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default Home;
