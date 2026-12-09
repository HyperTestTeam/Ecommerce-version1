
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchTrendingProducts } from "../utils/store.js";
import {
  ShoppingBag,
  Star,
  ArrowRight,
} from "lucide-react";
import "./TrendingNow.css";

const API_BASE = "https://ecommerce-version1-8.onrender.com";

const getProductName = (product) =>
  product.product_name || product.name || "ZAYLO Product";

const getProductImages = (product) => {
  let images = [];

  if (Array.isArray(product.product_images)) {
    images = product.product_images.map((item) =>
      typeof item === "string" ? item : item.image
    );
  } else if (Array.isArray(product.images)) {
    images = product.images;
  } else if (product.image) {
    images = [product.image];
  }

  return images
    .filter(Boolean)
    .map((image) => {
      if (typeof image !== "string") return "";

      if (
        image.startsWith("http") ||
        image.startsWith("data:")
      ) {
        return image;
      }

      return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
    })
    .filter(Boolean);
};

const isPublished = (product) => {
  const status = product.status;

  if (status === undefined || status === null) return true;

  return (
    status === true ||
    status === 1 ||
    status === "Published" ||
    status === "published"
  );
};

function TrendingNow() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH TRENDING PRODUCTS
  // ==========================================

  useEffect(() => {
    let active = true;

    const loadTrendingProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetchTrendingProducts();

        const allProducts = Array.isArray(response)
          ? response
          : response?.results || response?.data || [];

        const trendingProducts = allProducts.filter(
          (product) => isPublished(product)
        );

        if (active) {
          setProducts(trendingProducts);
        }
      } catch (err) {
        console.error("Trending products error:", err);

        if (active) {
          setError(
            err.message || "Unable to load trending products."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadTrendingProducts();

    return () => {
      active = false;
    };
  }, []);

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = (product) => {
    const stock = Number(product.stock_quantity ?? 0);

    if (stock <= 0) {
      alert("Sorry! This product is currently sold out.");
      return;
    }

    alert(`${getProductName(product)} selected!`);
  };

  // ==========================================
  // FORMAT PRICE
  // ==========================================

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  // ==========================================
  // VIEW ALL NAVIGATION
  // ==========================================

  const handleViewAll = () => {
    navigate("/trending");
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <section className="trending-section">
      <div className="trending-container">

        {/* HEADER */}

        <div className="trending-header">
          <div className="trending-heading">
            <span className="trending-label">
              MOST LOVED THIS WEEK
            </span>

            <h2>Trending Now</h2>
          </div>

          <button
            type="button"
            className="trending-view-all"
            onClick={handleViewAll}
          >
            View All
            <ArrowRight size={17} />
          </button>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="trending-message">
            Loading trending products...
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="trending-message">
            {error}
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && products.length === 0 && (
          <div className="trending-message">
            <ShoppingBag size={30} />

            <h3>No trending products yet</h3>

            <p>
              Admin Dashboard lo products ni Trending ga select cheyyi.
            </p>
          </div>
        )}

        {/* PRODUCT GRID */}

        {!loading && !error && products.length > 0 && (
          <div className="trending-grid">

            {products.slice(0, 4).map((product) => {
              const name = getProductName(product);
              const images = getProductImages(product);

              const price = Number(
                product.selling_price || 0
              );

              const oldPrice = Number(
                product.mrp || 0
              );

              const discount =
                oldPrice > price && oldPrice > 0
                  ? Math.round(
                      ((oldPrice - price) / oldPrice) * 100
                    )
                  : 0;

              const soldOut =
                Number(product.stock_quantity || 0) <= 0;

              const productId =
                product.product_id || product.id;

              return (
                <article
                  className="trending-card"
                  key={productId}
                >

                  {/* PRODUCT IMAGE */}

                  <div className="trending-image-wrapper">

                    <Link
                      to={`/shop?product=${encodeURIComponent(productId)}`}
                      className="trending-product-image-link"
                    >
                      {images.length > 0 ? (
                        <img
                          src={images[0]}
                          alt={name}
                          className="trending-product-image"
                          loading="lazy"
                        />
                      ) : (
                        <div className="trending-no-image">
                          <ShoppingBag size={35} />
                          <span>No Image</span>
                        </div>
                      )}
                    </Link>

                    {discount > 0 && (
                      <span className="trending-discount">
                        {discount}% OFF
                      </span>
                    )}

                    {soldOut && (
                      <span className="trending-sold-out">
                        SOLD OUT
                      </span>
                    )}

                  </div>

                  {/* PRODUCT DETAILS */}

                  <div className="trending-product-details">

                    <div className="trending-brand-row">
                      <span className="trending-brand">
                        {product.brand || "ZAYLO"}
                      </span>

                      {product.rating && (
                        <span className="trending-rating">
                          <Star
                            size={13}
                            fill="currentColor"
                          />
                          {product.rating}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/shop?product=${encodeURIComponent(productId)}`}
                      className="trending-product-link"
                    >
                      <h3>{name}</h3>
                    </Link>

                    <div className="trending-price-row">

                      <div className="trending-prices">
                        <strong>
                          ₹{formatPrice(price)}
                        </strong>

                        {oldPrice > price && (
                          <del>
                            ₹{formatPrice(oldPrice)}
                          </del>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`trending-add-btn ${
                          soldOut ? "disabled" : ""
                        }`}
                        onClick={() => handleAddToCart(product)}
                        disabled={soldOut}
                        aria-label={`Add ${name} to cart`}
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

        {/* EXPLORE ALL BUTTON */}

        {!loading && !error && products.length > 4 && (
          <div className="trending-bottom-action">
            <button
              type="button"
              onClick={handleViewAll}
              className="trending-view-all"
            >
              Explore All Trending Products
              <ArrowRight size={17} />
            </button>
          </div>
        )}

      </div>
    </section>
  );
}

export default TrendingNow;
