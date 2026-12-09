
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchTrendingProducts } from "../utils/store.js";
import {
  ShoppingBag,
  ArrowRight,
} from "lucide-react";
import "./TrendingNow.css";

const API_BASE = "https://ecommerce-version1-8.onrender.com";

const getImage = (product) => {
  let image =
    product.product_images?.[0]?.image ||
    product.images?.[0] ||
    product.image ||
    "";

  if (!image) return "";

  if (
    image.startsWith("http") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
};

const isPublished = (product) => {
  const status = product.status;

  if (status === undefined || status === null) {
    return true;
  }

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

  useEffect(() => {
    let active = true;

    const loadTrendingProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetchTrendingProducts();

        const data = Array.isArray(response)
          ? response
          : response?.results || response?.data || [];

        const trendingProducts = data.filter(isPublished);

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

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const handleAddToCart = (product) => {
    if (Number(product.stock_quantity || 0) <= 0) {
      alert("Sorry! This product is sold out.");
      return;
    }

    const name =
      product.product_name ||
      product.name ||
      "ZAYLO Product";

    alert(`${name} selected!`);
  };

  const handleViewAll = () => {
    navigate("/trending");
  };

  return (
    <section className="trending-section">
      <div className="trending-container">

        {/* SECTION HEADER */}

        <div className="trending-header">
          <div>
            <span className="trending-section-label">
              MOST LOVED THIS WEEK
            </span>

            <h2>Trending Now</h2>

            <p>
              Discover the products everyone is loving.
            </p>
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
          <div className="trending-empty">
            <ShoppingBag size={45} />

            <h3>No Trending Products Available</h3>

            <p>
              New trending products are coming soon!
            </p>

            <Link to="/shop">
              Explore Shop All
            </Link>
          </div>
        )}

        {/* PRODUCT CARDS */}

        {!loading && !error && products.length > 0 && (
          <div className="trending-grid">
            {products.slice(0, 4).map((product) => {
              const name =
                product.product_name ||
                product.name ||
                "ZAYLO Product";

              const image = getImage(product);

              const price = Number(
                product.selling_price || 0
              );

              const mrp = Number(product.mrp || 0);

              const discount =
                mrp > price && mrp > 0
                  ? Math.round(
                      ((mrp - price) / mrp) * 100
                    )
                  : 0;

              const soldOut =
                Number(product.stock_quantity || 0) <= 0;

              const productId =
                product.product_id || product.id;

              const productUrl = productId
                ? `/product/${productId}`
                : "/shop";

              return (
                <article
                  className="trending-card"
                  key={productId}
                >
                  {/* PRODUCT IMAGE */}

                  <Link
                    to={productUrl}
                    className="trending-image-wrap"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="trending-no-image">
                        <ShoppingBag size={36} />
                      </div>
                    )}

                    {discount > 0 && (
                      <span className="trending-discount">
                        {discount}% OFF
                      </span>
                    )}

                    {soldOut && (
                      <span className="trending-sold">
                        SOLD OUT
                      </span>
                    )}
                  </Link>

                  {/* PRODUCT DETAILS */}

                  <div className="trending-card-details">
                    <span className="trending-brand">
                      {product.brand || "ZAYLO"}
                    </span>

                    <Link
                      to={productUrl}
                      className="trending-product-name"
                    >
                      {name}
                    </Link>

                    <div className="trending-price-row">
                      <div>
                        <strong>
                          ₹{formatPrice(price)}
                        </strong>

                        {mrp > price && (
                          <del>
                            ₹{formatPrice(mrp)}
                          </del>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() =>
                          handleAddToCart(product)
                        }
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

        {/* BOTTOM ACTION */}

        {!loading && !error && products.length > 4 && (
          <div className="trending-bottom-action">
            <button
              type="button"
              onClick={handleViewAll}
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
