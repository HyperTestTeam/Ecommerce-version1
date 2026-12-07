
import React, { useEffect, useMemo, useState } from "react";
import { fetchProducts } from "../utils/store.js";
import "./ShopAll.css";

const categories = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Beauty",
  "Footwear",
  "Accessories",
  "Mobiles",
  "Kitchen",
];

// ==========================================
// GET PRODUCT IMAGES
// ==========================================

const getProductImages = (product) => {
  const images = [];

  // Single image
  if (product?.image && typeof product.image === "string") {
    images.push(product.image);
  }

  // Images stored as array or comma-separated URLs
  if (Array.isArray(product?.images)) {
    images.push(...product.images);
  } else if (typeof product?.images === "string") {
    images.push(
      ...product.images
        .split(",")
        .map((image) => image.trim())
    );
  }

  // Uploaded ProductImage records from Django
  if (Array.isArray(product?.product_images)) {
    product.product_images.forEach((item) => {
      if (item?.image) {
        images.push(item.image);
      }
    });
  }

  return [
    ...new Set(
      images.filter(
        (image) =>
          typeof image === "string" &&
          image.trim() !== ""
      )
    ),
  ];
};

// ==========================================
// PRODUCT PRICE
// ==========================================

const getProductPrice = (product) =>
  Number(
    product?.selling_price ??
    product?.present_price ??
    0
  );

const getActualPrice = (product) =>
  Number(
    product?.mrp ??
    product?.actual_price ??
    0
  );

// ==========================================
// DISCOUNT
// ==========================================

const calculateDiscount = (price, oldPrice) => {
  const current = Number(price);
  const original = Number(oldPrice);

  if (!original || original <= current) return 0;

  return Math.round(
    ((original - current) / original) * 100
  );
};

// ==========================================
// PRODUCT DETAILS
// ==========================================

const getProductName = (product) =>
  product?.product_name ||
  product?.name ||
  "Untitled Product";

const getProductBrand = (product) =>
  product?.brand ||
  product?.quality_fabric_type ||
  product?.fabric_type ||
  "ZAYLO";

const getProductStock = (product) =>
  Number(
    product?.stock_quantity ??
    product?.stock ??
    0
  );

// ==========================================
// PRODUCT TAG
// ==========================================

const getProductTag = (product) => {
  if (product?.is_flash_deal) {
    return "FLASH DEAL";
  }

  if (product?.is_today_top_deal) {
    return "DEAL OF THE DAY";
  }

  if (product?.is_trending) {
    return "TRENDING";
  }

  if (product?.is_new_arrival) {
    return "NEW ARRIVAL";
  }

  return "CURATED PICK";
};

// ==========================================
// NORMALIZE API RESPONSE
// ==========================================

const normalizeProducts = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.products)) {
    return data.products;
  }

  return [];
};

// ==========================================
// SHOP ALL COMPONENT
// ==========================================

const ShopAll = () => {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("All Categories");

  const [selectedBrand, setSelectedBrand] =
    useState("All brands");

  const [sortOrder, setSortOrder] =
    useState("featured");

  const [visibleCount, setVisibleCount] =
    useState(12);

  // ========================================
  // FETCH PRODUCTS FROM DJANGO BACKEND
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response = await fetchProducts();

        const backendProducts = normalizeProducts(response);

        // Customer Shop All should show published products.
        // Django API already filters status=True for customers.
        const publishedProducts = backendProducts.filter(
          (product) =>
            product &&
            product.status !== false
        );

        if (isMounted) {
          setProducts(publishedProducts);
        }

      } catch (error) {
        console.error(
          "Unable to fetch Shop All products:",
          error
        );

        if (isMounted) {
          setProducts([]);

          setLoadError(
            error?.message ||
            "Unable to connect to the product server."
          );
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    // Refresh when product update event is dispatched
    window.addEventListener(
      "zaylo-products-updated",
      loadProducts
    );

    return () => {
      isMounted = false;

      window.removeEventListener(
        "zaylo-products-updated",
        loadProducts
      );
    };
  }, []);

  // ========================================
  // DYNAMIC BRAND LIST
  // ========================================

  const brands = useMemo(() => {
    return [
      ...new Set(
        products
          .map(getProductBrand)
          .filter(
            (brand) => brand && brand !== "ZAYLO"
          )
      ),
    ];
  }, [products]);

  // ========================================
  // CATEGORY COUNTS
  // ========================================

  const categoryCounts = useMemo(() => {
    return categories.map((category) => ({
      name: category,

      count: products.filter(
        (product) =>
          product.category?.toLowerCase() ===
          category.toLowerCase()
      ).length,
    }));
  }, [products]);

  // ========================================
  // FILTER AND SORT PRODUCTS
  // ========================================

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All Categories") {
      result = result.filter(
        (product) =>
          product.category?.toLowerCase() ===
          selectedCategory.toLowerCase()
      );
    }

    if (selectedBrand !== "All brands") {
      result = result.filter(
        (product) =>
          getProductBrand(product) === selectedBrand
      );
    }

    if (sortOrder === "low-high") {
      result.sort(
        (a, b) =>
          getProductPrice(a) - getProductPrice(b)
      );

    } else if (sortOrder === "high-low") {
      result.sort(
        (a, b) =>
          getProductPrice(b) - getProductPrice(a)
      );

    } else if (sortOrder === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    }

    return result;

  }, [
    products,
    selectedCategory,
    selectedBrand,
    sortOrder,
  ]);

  const visibleProducts = filteredProducts.slice(
    0,
    visibleCount
  );

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setVisibleCount(12);
  };

  const handleBrandChange = (event) => {
    setSelectedBrand(event.target.value);
    setVisibleCount(12);
  };

  const handleSortChange = (event) => {
    setSortOrder(event.target.value);
    setVisibleCount(12);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="shop-all-page">

      {/* HEADER */}

      <div className="shop-all-header">

        <div className="header-text">

          <p className="eyebrow">
            THE ZAYLO EDIT / {products.length} PRODUCTS
          </p>

          <h1>Shop all</h1>

          <p className="subtitle">
            A considered edit of things worth bringing home.
          </p>

        </div>

        <div className="header-controls">

          <span className="showing-text">
            Showing {visibleProducts.length} of{" "}
            {filteredProducts.length} finds
          </span>

          <select
            className="sort-dropdown"
            value={sortOrder}
            onChange={handleSortChange}
          >
            <option value="featured">Sort: Featured</option>
            <option value="low-high">
              Price: Low to High
            </option>
            <option value="high-low">
              Price: High to Low
            </option>
            <option value="newest">
              Newest First
            </option>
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

              <li
                className={
                  selectedCategory === "All Categories"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  handleCategoryChange("All Categories")
                }
              >
                All Categories

                <span className="count">
                  {products.length}
                </span>
              </li>

              {categoryCounts.map((category) => (

                <li
                  key={category.name}
                  className={
                    selectedCategory === category.name
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    handleCategoryChange(category.name)
                  }
                >
                  {category.name}

                  <span className="count">
                    {category.count}
                  </span>

                </li>

              ))}

            </ul>

          </div>

          <div className="filter-section border-top">

            <h3>BRAND</h3>

            <select
              className="brand-dropdown"
              value={selectedBrand}
              onChange={handleBrandChange}
            >
              <option value="All brands">
                All brands
              </option>

              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}

            </select>

          </div>

        </aside>

        {/* PRODUCT GRID */}

        <main className="product-grid">

          {loading ? (

            <div className="shop-all-empty">
              <h3>Loading products...</h3>
              <p>Fetching products from ZAYLO store.</p>
            </div>

          ) : loadError ? (

            <div className="shop-all-empty">
              <h3>Unable to load products</h3>
              <p>{loadError}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>

          ) : visibleProducts.length > 0 ? (

            visibleProducts.map((product, index) => {

              const images = getProductImages(product);

              const price = getProductPrice(product);
              const oldPrice = getActualPrice(product);

              const discount = calculateDiscount(
                price,
                oldPrice
              );

              const name = getProductName(product);
              const image = images[0];

              const soldOut =
                getProductStock(product) <= 0;

              const tag = getProductTag(product);

              return (

                <div
                  className="product-card"
                  key={
                    product.product_id ||
                    product.id ||
                    index
                  }
                >

                  {/* PRODUCT IMAGE */}

                  <div className="product-image-wrapper">

                    {image ? (

                      <img
                        src={image}
                        alt={name}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display =
                            "none";
                        }}
                      />

                    ) : (

                      <div className="shop-product-no-image">
                        <span>No image available</span>
                      </div>

                    )}

                    <span className="card-tag">
                      {tag}
                    </span>

                    {discount > 0 && (
                      <span className="discount-badge">
                        {discount}% OFF
                      </span>
                    )}

                    {soldOut && (
                      <span className="sold-out-badge">
                        SOLD OUT
                      </span>
                    )}

                  </div>

                  {/* PRODUCT DETAILS */}

                  <div className="product-info">

                    <div className="brand-rating">

                      <span className="brand">
                        {getProductBrand(product)}
                      </span>

                      {product.rating && (
                        <span className="rating">
                          ★ {product.rating}
                        </span>
                      )}

                    </div>

                    <h3 className="product-name">
                      {name}
                    </h3>

                    {product.description && (
                      <p className="shop-product-description">
                        {product.description}
                      </p>
                    )}

                    <div className="price-action">

                      <div className="price-wrap">

                        <span className="currency">
                          ₹
                        </span>

                        <span className="current-price">
                          {price.toLocaleString("en-IN")}
                        </span>

                        {oldPrice > price && (
                          <span className="old-price">
                            ₹{oldPrice.toLocaleString("en-IN")}
                          </span>
                        )}

                      </div>

                      <button
                        className="add-to-cart-btn"
                        type="button"
                        disabled={soldOut}
                        aria-label={`Add ${name} to cart`}
                        title="Cart integration will be connected separately"
                      >
                        +
                      </button>

                    </div>

                  </div>

                </div>

              );
            })

          ) : (

            <div className="shop-all-empty">

              <h3>No products found</h3>

              <p>
                No published products are available in this category yet.
              </p>

              {selectedCategory !== "All Categories" && (

                <button
                  type="button"
                  onClick={() =>
                    handleCategoryChange("All Categories")
                  }
                >
                  View all products
                </button>

              )}

            </div>

          )}

        </main>

      </div>

      {/* LOAD MORE */}

      {!loading &&
        !loadError &&
        visibleCount < filteredProducts.length && (

          <div className="load-more-container">

            <button
              className="load-more-btn"
              type="button"
              onClick={() =>
                setVisibleCount((count) => count + 12)
              }
            >
              Load more ⌄
            </button>

          </div>

        )}

    </div>
  );
};

export default ShopAll;
