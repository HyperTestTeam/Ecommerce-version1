
import React from "react";
import "./ShopAll.css";

const ShopAll = () => {
  const categories = [
    { name: "Electronics", count: 30 },
    { name: "Fashion", count: 20 },
    { name: "Home & Kitchen", count: 20 },
    { name: "Beauty & Personal Care", count: 20 },
    { name: "Footwear", count: 20 },
    { name: "Accessories", count: 20 },
    { name: "Grocery & Lifestyle", count: 20 },
    { name: "Sports & Fitness", count: 20 },
  ];

  const products = [
    {
      id: 1,
      brand: "NEXA",
      name: "Aero Noise-Cancel Headphones - 01",
      price: "215",
      oldPrice: "1599",
      rating: "4.1",
      tag: "DEAL OF THE DAY",
      tagColor: "#E5D57E",
      status: "SOLD OUT",
      bgColor: "#F3E8A8",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 2,
      brand: "AURALIS",
      name: "Halo Pocket Projector - 02",
      price: "348",
      oldPrice: "599",
      rating: "4.4",
      tag: "CURATED PICK",
      tagColor: "#EAEAEA",
      bgColor: "#F8F8F8",
      image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 3,
      brand: "ORBIT",
      name: "Lumen Wireless Speaker - 03",
      price: "350",
      oldPrice: "699",
      rating: "4.7",
      tag: "CURATED PICK",
      tagColor: "#EAEAEA",
      bgColor: "#FCD5CE",
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 4,
      brand: "MORROW",
      name: "Echo Smart Desk Lamp - 04",
      price: "347",
      oldPrice: "499",
      rating: "4.1",
      tag: "CURATED PICK",
      tagColor: "#EAEAEA",
      bgColor: "#F3E8A8",
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 5,
      brand: "NEXA",
      name: "Arc Travel Charger - 05",
      price: "339",
      oldPrice: "899",
      rating: "4.4",
      tag: "BEST SELLER",
      tagColor: "#F4F4F4",
      bgColor: "#F8F8F8",
      image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 6,
      brand: "AURALIS",
      name: "Nova Studio Earbuds - 06",
      price: "326",
      oldPrice: "1049",
      rating: "4.7",
      tag: "NEW ARRIVAL",
      tagColor: "#FCD5CE",
      bgColor: "#FCD5CE",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 7,
      brand: "ORBIT",
      name: "Aero Noise-Cancel Headphones - 07",
      price: "53",
      oldPrice: "849",
      rating: "4.1",
      tag: "DEAL OF THE DAY",
      tagColor: "#E5D57E",
      bgColor: "#F3E8A8",
      image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 8,
      brand: "MORROW",
      name: "Halo Pocket Projector - 08",
      price: "79",
      oldPrice: "359",
      rating: "4.4",
      tag: "CURATED PICK",
      tagColor: "#EAEAEA",
      bgColor: "#F8F8F8",
      image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 9,
      brand: "NEXA",
      name: "Lumen Wireless Speaker - 09",
      price: "99",
      oldPrice: "439",
      rating: "4.7",
      tag: "BEST SELLER",
      tagColor: "#FCD5CE",
      bgColor: "#FCD5CE",
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 10,
      brand: "AURALIS",
      name: "Echo Smart Desk Lamp - 10",
      price: "115",
      oldPrice: "899",
      rating: "4.1",
      tag: "CURATED PICK",
      tagColor: "#E5D57E",
      bgColor: "#F3E8A8",
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 11,
      brand: "ORBIT",
      name: "Arc Travel Charger - 11",
      price: "125",
      oldPrice: "859",
      rating: "4.4",
      tag: "NEW ARRIVAL",
      tagColor: "#EAEAEA",
      bgColor: "#F8F8F8",
      image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=400&q=80",
    },
    {
      id: 12,
      brand: "MORROW",
      name: "Nova Studio Earbuds - 12",
      price: "216",
      oldPrice: "846",
      rating: "4.7",
      tag: "CURATED PICK",
      tagColor: "#FCD5CE",
      bgColor: "#FCD5CE",
      image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80",
    },
  ];

  // AUTOMATIC DISCOUNT CALCULATION
  const calculateDiscount = (price, oldPrice) => {
    const current = Number(price);
    const original = Number(oldPrice);

    if (!original || original <= current) {
      return 0;
    }

    return Math.round(((original - current) / original) * 100);
  };

  return (
    <div className="shop-all-page">

      {/* HEADER */}
      <div className="shop-all-header">
        <div className="header-text">
          <p className="eyebrow">THE ZAYLO EDIT / 200 PIECES</p>
          <h1>Shop all</h1>
          <p className="subtitle">
            A considered edit of things worth bringing home.
          </p>
        </div>

        <div className="header-controls">
          <span className="showing-text">
            Showing 12 of 200 finds
          </span>

          <select className="sort-dropdown">
            <option>Sort: Featured</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="shop-all-content">

        {/* FILTER SIDEBAR */}
        <aside className="filter-sidebar">

          <div className="filter-section">
            <h3>REFINE</h3>

            <ul className="category-list">
              {categories.map((cat, index) => (
                <li
                  key={index}
                  className={index === 0 ? "active" : ""}
                >
                  {cat.name}
                  <span className="count">{cat.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="filter-section border-top">
            <h3>BRAND</h3>

            <select className="brand-dropdown">
              <option>All brands</option>
              <option>Nexa</option>
              <option>Auralis</option>
              <option>Orbit</option>
              <option>Morrow</option>
            </select>
          </div>

          <div className="filter-section border-top">
            <h3>RATING</h3>

            <div className="rating-filter active">
              All ratings
            </div>

            <div className="rating-filter">★ 4.5 & up</div>
            <div className="rating-filter">★ 4 & up</div>
            <div className="rating-filter">★ 3.5 & up</div>
          </div>

        </aside>

        {/* PRODUCT GRID */}
        <main className="product-grid">

          {products.map((product) => {
            const discount = calculateDiscount(
              product.price,
              product.oldPrice
            );

            return (
              <div className="product-card" key={product.id}>

                {/* PRODUCT IMAGE */}
                <div
                  className="product-image-wrapper"
                  style={{ backgroundColor: product.bgColor }}
                >

                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  {/* PRODUCT TAG */}
                  <span
                    className="card-tag"
                    style={{ backgroundColor: product.tagColor }}
                  >
                    {product.tag}
                  </span>

                  {/* DISCOUNT BADGE */}
                  {discount > 0 && (
                    <span className="discount-badge">
                      {discount}% OFF
                    </span>
                  )}

                  {/* SOLD OUT */}
                  {product.status && (
                    <span className="sold-out-badge">
                      {product.status}
                    </span>
                  )}

                </div>

                {/* PRODUCT DETAILS */}
                <div className="product-info">

                  <div className="brand-rating">
                    <span className="brand">
                      {product.brand}
                    </span>

                    <span className="rating">
                      ★ {product.rating}
                    </span>
                  </div>

                  <h3 className="product-name">
                    {product.name}
                  </h3>

                  {/* PRICE AND CART */}
                  <div className="price-action">

                    <div className="price-wrap">
                      <span className="currency">₹</span>

                      <span className="current-price">
                        {product.price}
                      </span>

                      <span className="old-price">
                        ₹{product.oldPrice}
                      </span>
                    </div>

                    <button
                      className="add-to-cart-btn"
                      disabled={product.status === "SOLD OUT"}
                      aria-label={`Add ${product.name} to cart`}
                    >
                      +
                    </button>

                  </div>
                </div>

              </div>
            );
          })}

        </main>
      </div>

      {/* LOAD MORE */}
      <div className="load-more-container">
        <button className="load-more-btn">
          Load more ⌄
        </button>
      </div>

    </div>
  );
};

export default ShopAll;
