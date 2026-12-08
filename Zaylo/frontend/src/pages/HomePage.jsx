
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

function HomePage() {
  const [current, setCurrent] = useState(0);
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  const [timeLeft, setTimeLeft] = useState(3600);

  // ==========================================
  // HERO SLIDES
  // ==========================================

  const slides = [
    {
      title: "Discover Your Style",
      description: "Find something special for every moment.",
      image:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200",
    },
    {
      title: "New Season, New Looks",
      description: "Explore the latest trends and collections.",
      image:
        "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200",
    },
    {
      title: "Style That Speaks",
      description: "Refresh your wardrobe with ZAYLO.",
      image:
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200",
    },
  ];

  // ==========================================
  // PRODUCTS
  // ==========================================

  const products = [
    {
      id: 1,
      name: "Classic T-Shirt",
      price: 599,
      category: "Fashion",
      image:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
    },
    {
      id: 2,
      name: "Stylish Sneakers",
      price: 1299,
      category: "Footwear",
      image:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    },
    {
      id: 3,
      name: "Premium Watch",
      price: 999,
      category: "Accessories",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    },
    {
      id: 4,
      name: "Travel Backpack",
      price: 1499,
      category: "Bags",
      image:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    },
  ];

  // ==========================================
  // TRENDING COLLECTIONS
  // ==========================================

  const trendingCollections = [
    {
      name: "Everyday Fashion",
      image:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
    },
    {
      name: "Sneaker Trends",
      image:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    },
    {
      name: "Classic Accessories",
      image:
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
    },
    {
      name: "Travel Essentials",
      image:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700",
    },
  ];

  // ==========================================
  // TOP DEALS
  // ==========================================

  const topDeals = [
    { ...products[0], oldPrice: 799, discount: "25% OFF" },
    { ...products[1], oldPrice: 1599, discount: "19% OFF" },
    { ...products[2], oldPrice: 1299, discount: "23% OFF" },
    { ...products[3], oldPrice: 1899, discount: "21% OFF" },
  ];

  // ==========================================
  // FLASH DEALS
  // ==========================================

  const flashDeals = [
    { ...products[1], oldPrice: 1599, discount: "LIMITED DEAL" },
    { ...products[2], oldPrice: 1299, discount: "LIMITED DEAL" },
  ];

  // ==========================================
  // HERO AUTO SLIDER
  // ==========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [slides.length]);

  // ==========================================
  // FLASH DEAL COUNTDOWN
  // ==========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 3600));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = () => {
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;

    return `${String(hours).padStart(2, "0")}:${String(
      minutes
    ).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  // ==========================================
  // SEARCH PRODUCTS
  // ==========================================

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  // ==========================================
  // WISHLIST
  // ==========================================

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // ==========================================
  // PRODUCT CARDS
  // ==========================================

  const renderProductCards = (items, showDiscount = false) =>
    items.map((product) => (
      <div
        className="product-card"
        key={`${product.id}-${product.discount || "regular"}`}
      >
        <div className="product-image">
          <img src={product.image} alt={product.name} />

          {showDiscount && (
            <span className="deal-badge">{product.discount}</span>
          )}

          <button
            className="wishlist-btn"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
          >
            {wishlist.includes(product.id) ? "♥" : "♡"}
          </button>
        </div>

        <div className="product-info">
          <span>{product.category}</span>

          <h3>{product.name}</h3>

          <p>
            ₹{product.price.toLocaleString("en-IN")}

            {showDiscount && (
              <del>
                {" "}
                ₹{product.oldPrice.toLocaleString("en-IN")}
              </del>
            )}
          </p>

          <button
            className="add-cart-btn"
            onClick={() => setCartCount((count) => count + 1)}
          >
            Add to Cart +
          </button>
        </div>
      </div>
    ));

  // ==========================================
  // HOME PAGE UI
  // ==========================================

  return (
    <div className="dashboard">

      {/* PROMO BAR */}

      <div className="promo-bar">
        FREE DELIVERY ON ORDERS OVER ₹999 ✦ EXPLORE THE LATEST COLLECTION
      </div>

      {/* NAVBAR REMOVED */}

      {/* WELCOME / HERO SECTION */}

      <section className="welcome-section">
        <div className="welcome-text">
          <span className="small-heading">WELCOME TO ZAYLO</span>

          <h1>
            More Style.
            <br />
            More <span>Possibilities.</span>
          </h1>

          <p>
            Discover thoughtful fashion, everyday essentials
            and products selected just for you.
          </p>

          <Link to="/shop" className="primary-btn">
            Shop Now →
          </Link>
        </div>

        <div className="hero-carousel">
          <img
            src={slides[current].image}
            alt={slides[current].title}
          />

          <div className="slide-content">
            <h2>{slides[current].title}</h2>
            <p>{slides[current].description}</p>
          </div>

          <button
            className="slide-arrow previous"
            onClick={() =>
              setCurrent(
                (current - 1 + slides.length) % slides.length
              )
            }
          >
            ❮
          </button>

          <button
            className="slide-arrow next"
            onClick={() =>
              setCurrent((current + 1) % slides.length)
            }
          >
            ❯
          </button>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}

      <section className="category-section">
        <h2>Shop by Category</h2>

        <div className="category-grid">
          <Link to="/shop" className="category-card fashion">
            <h3>Fashion</h3>
          </Link>

          <Link to="/shop" className="category-card footwear">
            <h3>Footwear</h3>
          </Link>

          <Link to="/shop" className="category-card accessories">
            <h3>Accessories</h3>
          </Link>

          <Link to="/shop" className="category-card bags">
            <h3>Bags</h3>
          </Link>
        </div>
      </section>

      {/* TRENDING COLLECTIONS */}

      <section className="trending-section">
        <div className="section-heading">
          <div>
            <span className="small-heading">
              EXPLORE WHAT'S POPULAR
            </span>

            <h2>Trending Collections</h2>
          </div>

          <Link to="/trending">Explore All →</Link>
        </div>

        <div className="trending-grid">
          {trendingCollections.map((item) => (
            <Link
              to="/trending"
              className="trending-card"
              key={item.name}
            >
              <img src={item.image} alt={item.name} />

              <div>
                <h3>{item.name}</h3>
                <span>Explore Collection →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* TODAY'S TOP DEALS */}

      <section className="deals-section">
        <div className="section-heading">
          <div>
            <span className="small-heading">
              SPECIAL SAVINGS FOR YOU
            </span>

            <h2>Today's Top Deals</h2>
          </div>

          <Link to="/top-deals">View All →</Link>
        </div>

        <div className="product-grid">
          {renderProductCards(topDeals, true)}
        </div>
      </section>

      {/* FLASH DEALS */}

      <section className="flash-section">
        <div className="flash-heading">
          <div>
            <span className="small-heading">
              HURRY! OFFERS END SOON
            </span>

            <h2>⚡ Flash Deals</h2>

            <p>
              Grab your favourites before time runs out!
            </p>
          </div>

          <div className="countdown">
            <span>ENDS IN</span>
            <strong>{formatTime()}</strong>
          </div>

          <Link to="/flash-deals" className="primary-btn">
            View All →
          </Link>
        </div>

        <div className="product-grid">
          {renderProductCards(flashDeals, true)}
        </div>
      </section>

      {/* BEST SELLERS */}

      <section className="featured-section">
        <div className="section-heading">
          <div>
            <span className="small-heading">
              CUSTOMER FAVOURITES
            </span>

            <h2>Best Sellers</h2>
          </div>

          <Link to="/best-sellers">View All →</Link>
        </div>

        <p className="no-products">
          Discover our customer favourite products.
        </p>
      </section>

      {/* REGULAR PRODUCTS */}

      <section className="featured-section">
        <div className="section-heading">
          <div>
            <span className="small-heading">
              HANDPICKED FOR YOU
            </span>

            <h2>Regular Products</h2>
          </div>

          <Link to="/shop">Shop All →</Link>
        </div>

        <div className="product-grid">
          {renderProductCards(filteredProducts)}
        </div>

        {filteredProducts.length === 0 && (
          <p className="no-products">
            No matching products found.
          </p>
        )}
      </section>

      {/* NEW ARRIVALS BANNER */}

      <section className="arrival-banner">
        <div className="arrival-content">
          <span>JUST ARRIVED</span>

          <h2>
            NEW SEASON.
            <br />
            NEW POSSIBILITIES.
          </h2>

          <p>
            Discover fresh styles and find your next favourite.
          </p>

          <Link to="/shop" className="arrival-btn">
            Discover New Arrivals →
          </Link>
        </div>

        <div className="arrival-side">
          <span>THE</span>
          <h2>NEW</h2>
          <h3>COLLECTION</h3>
          <span>IS HERE ✦</span>
        </div>
      </section>

      {/* BENEFITS */}

      <section className="benefits-section">
        <div>
          <span>🚚</span>
          <h3>Easy Delivery</h3>
          <p>Convenient delivery to your doorstep.</p>
        </div>

        <div>
          <span>↩</span>
          <h3>Easy Returns</h3>
          <p>Simple and convenient return process.</p>
        </div>

        <div>
          <span>♡</span>
          <h3>Quality Products</h3>
          <p>Products selected with care.</p>
        </div>
      </section>

      {/* DISCOUNT BANNER */}

      <section className="discount-banner">
        <div className="discount-content">
          <span className="discount-label">
            LIMITED TIME OFFER
          </span>

          <h2>A LITTLE MORE STYLE,</h2>

          <h1 className="savings-heading">
            A LOT MORE SAVINGS!
          </h1>

          <p>
            Enjoy up to 30% OFF on selected collections.
          </p>

          <Link to="/top-deals" className="discount-btn">
            Explore Offers →
          </Link>
        </div>

        <div className="discount-highlight">
          <h2>UP TO 30% OFF</h2>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="dashboard-footer">
        <div className="footer-image">
          <div className="footer-image-text">
            <h2>STYLE THAT DEFINES YOU</h2>

            <p>
              Discover your favourite collection with ZAYLO.
            </p>

            <Link to="/shop">Explore Now →</Link>
          </div>

          <div className="footer-bottom">
            <h2>ZAYLO</h2>

            <p>
              Discover more. Shop better. Live stylishly.
            </p>

            <p>© 2026 ZAYLO. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default HomePage;
