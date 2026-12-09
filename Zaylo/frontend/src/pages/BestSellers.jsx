
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Trophy,
  ShoppingBag,
  ArrowRight,
  Star,
  Award,
  TrendingUp,
} from "lucide-react";
import { fetchProducts } from "../utils/store.js";
import "./BestSellers.css";

const API_BASE = "https://ecommerce-version1-8.onrender.com";

const getImage = (product) => {
  const image =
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

function BestSellers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadBestSellers = async () => {
      try {
        const response = await fetchProducts();

        const data = Array.isArray(response)
          ? response
          : response?.results || response?.data || [];

        // Temporary frontend filtering.
        // Backend lo best seller field add chesaka
        // exact filtering connect cheddham.
        const bestSellers = data.filter((product) => {
          const status = product.status;

          const published =
            status === undefined ||
            status === null ||
            status === true ||
            status === 1 ||
            status === "Published" ||
            status === "published";

          return (
            published &&
            (
              product.is_best_seller === true ||
              product.is_best_seller === 1 ||
              product.is_best_seller === "true"
            )
          );
        });

        if (active) setProducts(bestSellers);
      } catch (err) {
        console.error("Best sellers error:", err);

        if (active) {
          setError(err.message || "Unable to load best sellers.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadBestSellers();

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

    alert(
      `${product.product_name || product.name} selected!`
    );
  };

  return (
    <main className="bestsellers-page">

      {/* =================================
          HERO SECTION
      ================================= */}

      <section className="bestsellers-hero">
        <div className="bestsellers-hero-content">

          <span className="bestsellers-eyebrow">
            <Trophy size={16} />
            CUSTOMER FAVOURITES
          </span>

          <h1>
            Best <span>Sellers.</span>
            <br />
            Loved by Everyone.
          </h1>

          <p>
            Explore the products everyone is talking about.
            Discover customer favourites and find your next
            must-have purchase.
          </p>

          <Link
            to="/shop"
            className="bestsellers-shop-btn"
          >
            Discover Collection
            <ArrowRight size={18} />
          </Link>

          <div className="bestsellers-stats">
            <div>
              <Award size={20} />
              <span>TOP PICKS</span>
            </div>

            <div>
              <Star size={20} />
              <span>CUSTOMER FAVOURITES</span>
            </div>

            <div>
              <TrendingUp size={20} />
              <span>MOST POPULAR</span>
            </div>
          </div>

        </div>

        <div className="bestsellers-hero-visual">
          <div className="bestsellers-orbit orbit-one"></div>
          <div className="bestsellers-orbit orbit-two"></div>

          <div className="bestsellers-trophy">
            <Trophy size={110} strokeWidth={1.2} />
          </div>

          <span className="bestsellers-floating floating-one">
            #1
          </span>

          <span className="bestsellers-floating floating-two">
            TOP RATED
          </span>
        </div>
      </section>

      {/* =================================
          PRODUCTS SECTION
      ================================= */}

      <section className="bestsellers-products">

        <div className="bestsellers-section-header">
          <div>
            <span className="bestsellers-section-label">
              THE PEOPLE'S CHOICE
            </span>

            <h2>Our Best Sellers</h2>

            <p>
              The favourites that deserve a place in your collection.
            </p>
          </div>

          <Link to="/shop" className="bestsellers-view-all">
            View all products
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="bestsellers-message">
            Loading best sellers...
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="bestsellers-message">
            {error}
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && products.length === 0 && (
          <div className="bestsellers-empty">
            <Trophy size={48} />

            <h3>Best Sellers Coming Soon</h3>

            <p>
              Our most loved products will appear here.
            </p>

            <Link to="/shop">
              Explore Shop All
            </Link>
          </div>
        )}

        {/* PRODUCT GRID */}

        {!loading && !error && products.length > 0 && (
          <div className="bestsellers-grid">

            {products.map((product, index) => {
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
                  className="bestsellers-card"
                  key={product.product_id || product.id}
                >

                  <Link
                    to={`/product/${product.product_id}`}
                    className="bestsellers-image-wrap"
                  >
                    {getImage(product) ? (
                      <img
                        src={getImage(product)}
                        alt={name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="bestsellers-no-image">
                        <ShoppingBag size={38} />
                      </div>
                    )}

                    <span className="bestsellers-rank">
                      #{String(index + 1).padStart(2, "0")}
                    </span>

                    {discount > 0 && (
                      <span className="bestsellers-discount">
                        {discount}% OFF
                      </span>
                    )}

                    {soldOut && (
                      <span className="bestsellers-sold">
                        SOLD OUT
                      </span>
                    )}
                  </Link>

                  <div className="bestsellers-card-content">

                    <div className="bestsellers-brand">
                      {product.brand || "ZAYLO"}
                    </div>

                    <Link
                      to={`/product/${product.product_id}`}
                      className="bestsellers-name"
                    >
                      {name}
                    </Link>

                    <div className="bestsellers-price-row">

                      <div className="bestsellers-prices">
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
                        onClick={() => handleAddToCart(product)}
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

      </section>
    </main>
  );
}

export default BestSellers;
