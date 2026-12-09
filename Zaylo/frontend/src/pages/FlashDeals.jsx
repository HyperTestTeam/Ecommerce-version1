import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Zap,
  Clock,
  ShoppingBag,
  ArrowRight,
  Flame,
  Tag,
} from "lucide-react";
import { fetchFlashDeals } from "../utils/store.js";
import "./FlashDeals.css";

const API_BASE = "https://ecommerce-version1-8.onrender.com";

// ==========================================
// IMAGE HANDLER
// ==========================================

const getImage = (product) => {
  let image = "";

  if (
    Array.isArray(product.product_images) &&
    product.product_images.length > 0
  ) {
    image =
      product.product_images[0]?.image ||
      product.product_images[0]?.image_url ||
      "";
  }

  if (!image && Array.isArray(product.images)) {
    image =
      product.images[0]?.image ||
      product.images[0]?.image_url ||
      product.images[0] ||
      "";
  }

  // Backend images field sometimes comma-separated string ga untundi.
  if (!image && typeof product.images === "string") {
    image = product.images.split(",")[0]?.trim() || "";
  }

  if (!image) {
    image = product.image || "";
  }

  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  image = image.trim();

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
};

// ==========================================
// DATE HELPERS
// ==========================================

const getTimestamp = (date) => {
  if (!date) return null;

  const timestamp = new Date(date).getTime();

  return Number.isNaN(timestamp) ? null : timestamp;
};

const getDealStatus = (product, currentTime) => {
  const start = getTimestamp(product.flash_deal_start);
  const end = getTimestamp(product.flash_deal_end);

  if (end && currentTime >= end) {
    return "expired";
  }

  if (start && currentTime < start) {
    return "upcoming";
  }

  return "active";
};

const formatCountdown = (targetDate, currentTime) => {
  const target = getTimestamp(targetDate);

  if (!target) return "";

  const difference = Math.max(0, target - currentTime);

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor(
    (difference / (1000 * 60 * 60)) % 24
  );
  const minutes = Math.floor(
    (difference / (1000 * 60)) % 60
  );
  const seconds = Math.floor((difference / 1000) % 60);

  return `${days}d ${String(hours).padStart(2, "0")}h ${String(
    minutes
  ).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
};

// ==========================================
// MAIN COMPONENT
// ==========================================

function FlashDeals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Countdown update every second.
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch Flash Deals from Django backend.
  useEffect(() => {
    let active = true;

    const loadDeals = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetchFlashDeals();

        const data = Array.isArray(response)
          ? response
          : response?.results || response?.data || [];

        if (active) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Flash Deals API Error:", err);

        if (active) {
          setError(
            err.message || "Unable to load Flash Deals. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDeals();

    return () => {
      active = false;
    };
  }, []);

  // Remove expired deals automatically.
  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const status = getDealStatus(product, currentTime);

      // Expired products should not appear in Flash Deals.
      if (status === "expired") return false;

      // If backend sends the flag, verify that it is a Flash Deal.
      if (
        product.is_flash_deal !== undefined &&
        product.is_flash_deal !== null &&
        product.is_flash_deal !== true &&
        product.is_flash_deal !== 1 &&
        product.is_flash_deal !== "true"
      ) {
        return false;
      }

      return true;
    });
  }, [products, currentTime]);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = (product) => {
    const stock = Number(product.stock_quantity || 0);
    const status = getDealStatus(product, Date.now());

    if (status === "upcoming") {
      alert("This Flash Deal has not started yet!");
      return;
    }

    if (stock <= 0) {
      alert("Sorry! This product is sold out.");
      return;
    }

    alert(`${product.product_name || product.name} selected!`);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="flash-page">
      {/* HERO SECTION */}
      <section className="flash-hero">
        <div className="flash-hero-content">
          <span className="flash-eyebrow">
            <Zap size={15} fill="currentColor" />
            EXCLUSIVE LIMITED-TIME OFFERS
          </span>

          <h1>
            Flash <span>Deals.</span>
            <br />
            Unmissable Prices.
          </h1>

          <p>
            Discover incredible offers on products you love.
            Grab your favourites before they're gone.
          </p>

          <Link to="/shop" className="flash-shop-btn">
            Explore all products
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="flash-hero-art">
          <div className="flash-glow"></div>

          <div className="flash-circle">
            <Zap size={105} fill="currentColor" />
          </div>

          <span className="flash-art-label">HOT DEALS</span>
          <span className="flash-art-small">LIMITED OFFERS</span>
        </div>

        <div className="flash-hero-bottom">
          <span>
            <Flame size={16} />
            HOTTEST OFFERS
          </span>

          <span>
            <Clock size={16} />
            LIMITED STOCK
          </span>

          <span>
            <Tag size={16} />
            AMAZING DISCOUNTS
          </span>
        </div>
      </section>

      {/* DEALS SECTION */}
      <section className="flash-products-section">
        <div className="flash-section-header">
          <div>
            <span className="flash-section-label">
              DON'T MISS OUT
            </span>

            <h2>Today's Flash Deals</h2>

            <p>Handpicked deals at incredible prices.</p>
          </div>

          <Link to="/shop" className="flash-view-all">
            Shop all <ArrowRight size={17} />
          </Link>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flash-message">
            <span className="flash-loader"></span>
            Loading amazing deals...
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="flash-message flash-error">
            <Zap size={28} />
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && visibleProducts.length === 0 && (
          <div className="flash-empty">
            <Zap size={45} />

            <h3>No Flash Deals Available</h3>

            <p>
              New exciting offers are coming soon!
              Check back later for amazing deals.
            </p>

            <Link to="/shop">Explore Shop All</Link>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && !error && visibleProducts.length > 0 && (
          <div className="flash-grid">
            {visibleProducts.map((product) => {
              const name =
                product.product_name ||
                product.name ||
                "ZAYLO Product";

              const mrp = Number(product.mrp || 0);

              // Flash Deal price has priority over normal selling price.
              const price = Number(
                product.flash_deal_price ||
                  product.selling_price ||
                  0
              );

              const discount =
                mrp > price && mrp > 0
                  ? Math.round(((mrp - price) / mrp) * 100)
                  : 0;

              const stock = Number(product.stock_quantity || 0);
              const soldOut = stock <= 0;

              const dealStatus = getDealStatus(
                product,
                currentTime
              );

              const upcoming = dealStatus === "upcoming";

              const countdownTarget = upcoming
                ? product.flash_deal_start
                : product.flash_deal_end;

              const countdownLabel = upcoming
                ? "DEAL STARTS IN"
                : product.flash_deal_end
                ? "DEAL ENDS IN"
                : "";

              const countdown = countdownTarget
                ? formatCountdown(countdownTarget, currentTime)
                : "";

              const image = getImage(product);

              const productId =
                product.product_id || product.id;

              return (
                <article
                  className={`flash-card ${
                    upcoming ? "flash-card-upcoming" : ""
                  }`}
                  key={productId}
                >
                  {/* PRODUCT IMAGE */}
                  <Link
                    to={`/product/${productId}`}
                    className="flash-image-wrap"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={name}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="flash-no-image">
                        <ShoppingBag size={36} />
                        <span>No Image</span>
                      </div>
                    )}

                    {discount > 0 && (
                      <span className="flash-discount">
                        {discount}% OFF
                      </span>
                    )}

                    {soldOut && (
                      <span className="flash-sold">
                        SOLD OUT
                      </span>
                    )}

                    {upcoming && (
                      <span className="flash-upcoming-label">
                        COMING SOON
                      </span>
                    )}
                  </Link>

                  {/* PRODUCT DETAILS */}
                  <div className="flash-card-details">
                    <span className="flash-brand">
                      {product.brand || "ZAYLO"}
                    </span>

                    <Link
                      to={`/product/${productId}`}
                      className="flash-product-name"
                    >
                      {name}
                    </Link>

                    {/* COUNTDOWN */}
                    {countdown && countdownLabel && (
                      <div
                        className={`flash-countdown ${
                          upcoming ? "flash-countdown-upcoming" : ""
                        }`}
                      >
                        <span className="flash-countdown-label">
                          <Clock size={13} />
                          {countdownLabel}
                        </span>

                        <strong>{countdown}</strong>
                      </div>
                    )}

                    {/* PRICE */}
                    <div className="flash-price-row">
                      <div>
                        <strong>₹{formatPrice(price)}</strong>

                        {mrp > price && (
                          <del>₹{formatPrice(mrp)}</del>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={soldOut || upcoming}
                        onClick={() => handleAddToCart(product)}
                        aria-label="Add to cart"
                        title={
                          upcoming
                            ? "Deal not started yet"
                            : soldOut
                            ? "Sold out"
                            : "Add to cart"
                        }
                      >
                        {soldOut ? "×" : "+"}
                      </button>
                    </div>

                    {upcoming && (
                      <p className="flash-upcoming-note">
                        This deal will be available soon.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default FlashDeals;