import React from "react";
import { Link } from "react-router-dom";
import "./TrendingNow.css";

const trendingProducts = [
  {
    id: 1,
    brand: "NEXA",
    name: "Aero Noise-Cancel Headphones · 01",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
    price: 215,
    oldPrice: 1099,
    discount: "80% OFF",
    rating: 4.1,
    soldOut: true,
  },
  {
    id: 2,
    brand: "COMMON THREAD",
    name: "Sable Linen Overshirt · 08",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
    price: 116,
    oldPrice: 389,
    discount: "70% OFF",
    rating: 4.4,
    soldOut: false,
  },
  {
    id: 3,
    brand: "NOMA LIVING",
    name: "Moss Oak Serving Board · 02",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=85",
    price: 348,
    oldPrice: 999,
    discount: "65% OFF",
    rating: 4.4,
    soldOut: false,
  },
  {
    id: 4,
    brand: "CASA FORM",
    name: "Dune Linen Table Runner · 27",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
    price: 246,
    oldPrice: 999,
    discount: "75% OFF",
    rating: 4.7,
    soldOut: false,
  },
];

function TrendingNow() {
  const handleAddToCart = (product) => {
    if (product.soldOut) {
      alert("Sorry! This product is currently sold out.");
      return;
    }

    alert(`${product.name} added to your cart!`);
  };

  return (
    <section className="trending-section">
      <div className="trending-container">

        {/* SECTION HEADER */}
        <div className="trending-header">
          <div className="trending-heading">
            <span className="trending-label">
              MOST LOVED THIS WEEK
            </span>

            <h2>Trending now</h2>
          </div>

          {/* THIS IS THE UPDATED LINK TO GO TO SHOP ALL */}
          <Link to="/shop-all" className="trending-view-all">
            View all <span>→</span>
          </Link>
        </div>

        {/* PRODUCT CARDS */}
        <div className="trending-grid">
          {trendingProducts.map((product) => (
            <article className="trending-card" key={product.id}>

              {/* PRODUCT IMAGE */}
              <div className="trending-image-wrapper">
                <img
                  src={product.image}
                  alt={product.name}
                  className="trending-product-image"
                  loading="lazy"
                />

                {/* DISCOUNT BADGE */}
                <span className="trending-discount">
                  {product.discount}
                </span>

                {/* SOLD OUT */}
                {product.soldOut && (
                  <span className="trending-sold-out">
                    SOLD OUT
                  </span>
                )}
              </div>

              {/* PRODUCT DETAILS */}
              <div className="trending-product-details">

                <div className="trending-brand-row">
                  <span className="trending-brand">
                    {product.brand}
                  </span>

                  <span className="trending-rating">
                    <span>★</span> {product.rating}
                  </span>
                </div>

                <h3>{product.name}</h3>

                {/* PRICE AND ADD BUTTON */}
                <div className="trending-price-row">
                  <div className="trending-prices">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    <del>
                      ₹{product.oldPrice.toLocaleString("en-IN")}
                    </del>
                  </div>

                  <button
                    type="button"
                    className={`trending-add-btn ${
                      product.soldOut ? "disabled" : ""
                    }`}
                    onClick={() => handleAddToCart(product)}
                    aria-label={`Add ${product.name} to cart`}
                    title={
                      product.soldOut
                        ? "Sold Out"
                        : "Add to Cart"
                    }
                  >
                    {product.soldOut ? "×" : "+"}
                  </button>
                </div>

              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default TrendingNow;