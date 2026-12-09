
import React, { useEffect, useState } from "react";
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

const getImage = (product) => {
  let image =
    product.product_images?.[0]?.image ||
    product.images?.[0] ||
    product.image ||
    "";

  if (!image) return "";

  if (image.startsWith("http") || image.startsWith("data:")) {
    return image;
  }

  return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
};

function FlashDeals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDeals = async () => {
      try {
        const response = await fetchFlashDeals();

        const data = Array.isArray(response)
          ? response
          : response?.results || response?.data || [];

        if (active) setProducts(data);
      } catch (err) {
        console.error(err);
        if (active) setError(err.message || "Unable to load deals.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDeals();

    return () => {
      active = false;
    };
  }, []);

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const handleAddToCart = (product) => {
    if (Number(product.stock_quantity || 0) <= 0) {
      alert("Sorry! This product is sold out.");
      return;
    }

    alert(`${product.product_name || product.name} selected!`);
  };

  return (
    <main className="flash-page">

      {/* HERO */}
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
          <span className="flash-art-label">
            HOT DEALS
          </span>
          <span className="flash-art-small">
            LIMITED OFFERS
          </span>
        </div>

        <div className="flash-hero-bottom">
          <span><Flame size={16} /> HOTTEST OFFERS</span>
          <span><Clock size={16} /> LIMITED STOCK</span>
          <span><Tag size={16} /> AMAZING DISCOUNTS</span>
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

        {loading && (
          <div className="flash-message">
            Loading amazing deals...
          </div>
        )}

        {!loading && error && (
          <div className="flash-message">{error}</div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="flash-empty">
            <Zap size={45} />
            <h3>No Flash Deals Available</h3>
            <p>New exciting offers are coming soon!</p>
            <Link to="/shop">Explore Shop All</Link>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="flash-grid">
            {products.map((product) => {
              const name =
                product.product_name ||
                product.name ||
                "ZAYLO Product";

              const price = Number(product.selling_price || 0);
              const mrp = Number(product.mrp || 0);

              const discount =
                mrp > price && mrp > 0
                  ? Math.round(((mrp - price) / mrp) * 100)
                  : 0;

              const soldOut =
                Number(product.stock_quantity || 0) <= 0;

              return (
                <article
                  className="flash-card"
                  key={product.product_id || product.id}
                >
                  <Link
                    to={`/product/${product.product_id}`}
                    className="flash-image-wrap"
                  >
                    {getImage(product) ? (
                      <img
                        src={getImage(product)}
                        alt={name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="flash-no-image">
                        <ShoppingBag size={36} />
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
                  </Link>

                  <div className="flash-card-details">
                    <span className="flash-brand">
                      {product.brand || "ZAYLO"}
                    </span>

                    <Link
                      to={`/product/${product.product_id}`}
                      className="flash-product-name"
                    >
                      {name}
                    </Link>

                    <div className="flash-price-row">
                      <div>
                        <strong>₹{formatPrice(price)}</strong>
                        {mrp > price && (
                          <del>₹{formatPrice(mrp)}</del>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => handleAddToCart(product)}
                        aria-label="Add to cart"
                      >
                        {soldOut ? "×" : "+"}
                      </button>
                    </div>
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
