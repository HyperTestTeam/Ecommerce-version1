
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchProducts } from "../utils/store.js";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";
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

const PAGE_SIZE = 12;

// ==========================================
// PRODUCT IMAGES
// ==========================================

const getProductImages = (product) => {
  const images = [];

  if (product?.image && typeof product.image === "string") {
    images.push(product.image);
  }

  if (Array.isArray(product?.images)) {
    images.push(...product.images);
  } else if (typeof product?.images === "string") {
    images.push(
      ...product.images.split(",").map((image) => image.trim())
    );
  }

  if (Array.isArray(product?.product_images)) {
    product.product_images.forEach((item) => {
      if (item?.image) images.push(item.image);
    });
  }

  return [
    ...new Set(
      images.filter(
        (image) =>
          typeof image === "string" && image.trim() !== ""
      )
    ),
  ];
};

// ==========================================
// PRODUCT DETAILS
// ==========================================

const getProductPrice = (product) =>
  Number(product?.selling_price ?? product?.present_price ?? 0);

const getActualPrice = (product) =>
  Number(product?.mrp ?? product?.actual_price ?? 0);

const calculateDiscount = (price, oldPrice) => {
  const current = Number(price);
  const original = Number(oldPrice);

  if (!original || original <= current) return 0;

  return Math.round(((original - current) / original) * 100);
};

const getProductName = (product) =>
  product?.product_name || product?.name || "Untitled Product";

const getProductBrand = (product) =>
  product?.brand ||
  product?.quality_fabric_type ||
  product?.fabric_type ||
  "ZAYLO";

const getProductStock = (product) =>
  Number(product?.stock_quantity ?? product?.stock ?? 0);

const getProductTag = (product) => {
  if (product?.is_flash_deal) return "FLASH DEAL";
  if (product?.is_today_top_deal) return "DEAL OF THE DAY";
  if (product?.is_trending) return "TRENDING";
  if (product?.is_new_arrival) return "NEW ARRIVAL";
  return "CURATED PICK";
};

const normalizeProducts = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.products)) return data.products;
  return [];
};

// ==========================================
// SHOP ALL COMPONENT
// ==========================================

const ShopAll = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [selectedCategory, setSelectedCategory] =
    useState("All Categories");

  const [selectedBrand, setSelectedBrand] =
    useState("All brands");

  const [sortOrder, setSortOrder] = useState("featured");

  const [currentPage, setCurrentPage] = useState(1);

  // ========================================
  // FETCH PRODUCTS
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const response = await fetchProducts();
        const backendProducts = normalizeProducts(response);

        const publishedProducts = backendProducts.filter(
          (product) => product && product.status !== false
        );

        if (isMounted) {
          setProducts(publishedProducts);
        }
      } catch (error) {
        console.error("Shop All products error:", error);

        if (isMounted) {
          setProducts([]);
          setLoadError(
            error?.message || "Unable to connect to ZAYLO store."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProducts();

    window.addEventListener("zaylo-products-updated", loadProducts);

    return () => {
      isMounted = false;
      window.removeEventListener(
        "zaylo-products-updated",
        loadProducts
      );
    };
  }, []);

  // ========================================
  // DYNAMIC BRANDS
  // ========================================

  const brands = useMemo(
    () => [
      ...new Set(
        products
          .map(getProductBrand)
          .filter((brand) => brand && brand !== "ZAYLO")
      ),
    ],
    [products]
  );

  // ========================================
  // CATEGORY COUNTS
  // ========================================

  const categoryCounts = useMemo(
    () =>
      categories.map((category) => ({
        name: category,
        count: products.filter(
          (product) =>
            product.category?.toLowerCase() === category.toLowerCase()
        ).length,
      })),
    [products]
  );

  // ========================================
  // FILTER AND SORT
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
        (product) => getProductBrand(product) === selectedBrand
      );
    }

    if (sortOrder === "low-high") {
      result.sort(
        (a, b) => getProductPrice(a) - getProductPrice(b)
      );
    } else if (sortOrder === "high-low") {
      result.sort(
        (a, b) => getProductPrice(b) - getProductPrice(a)
      );
    } else if (sortOrder === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
      );
    }

    return result;
  }, [products, selectedCategory, selectedBrand, sortOrder]);

  // ========================================
  // PAGINATION
  // ========================================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  const validPage = Math.min(currentPage, totalPages);

  const startIndex = (validPage - 1) * PAGE_SIZE;

  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const changePage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetPage = () => setCurrentPage(1);

  // ========================================
  // FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    resetPage();
  };

  // Brand selection OR page navigation
  const handleBrandChange = (event) => {
    const value = event.target.value;

    // Special navigation options
    if (value.startsWith("__page:")) {
      const route = value.replace("__page:", "");

      setSelectedBrand("All brands");
      navigate(route);
      return;
    }

    // Normal brand filtering
    setSelectedBrand(value);
    resetPage();
  };

  const handleSortChange = (event) => {
    setSortOrder(event.target.value);
    resetPage();
  };

  // ========================================
  // PAGE NUMBERS
  // ========================================

  const getPageNumbers = () => {
    const pages = [];
    const start = Math.max(1, validPage - 2);
    const end = Math.min(totalPages, validPage + 2);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="shop-all-page">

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
            {filteredProducts.length > 0
              ? `Showing ${startIndex + 1}–${Math.min(
                  startIndex + PAGE_SIZE,
                  filteredProducts.length
                )} of ${filteredProducts.length} finds`
              : "Showing 0 finds"}
          </span>

          <select
            className="sort-dropdown"
            value={sortOrder}
            onChange={handleSortChange}
          >
            <option value="featured">Sort: Featured</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>

      <div className="shop-all-content">

        {/* SIDEBAR */}

        <aside className="filter-sidebar">
          <div className="filter-section">
            <h3>REFINE</h3>

            <ul className="category-list">
              <li
                className={
                  selectedCategory === "All Categories" ? "active" : ""
                }
                onClick={() => handleCategoryChange("All Categories")}
              >
                All Categories
                <span className="count">{products.length}</span>
              </li>

              {categoryCounts.map((category) => (
                <li
                  key={category.name}
                  className={
                    selectedCategory === category.name ? "active" : ""
                  }
                  onClick={() => handleCategoryChange(category.name)}
                >
                  {category.name}
                  <span className="count">{category.count}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* BRAND + EXPLORE PAGES DROPDOWN */}

          <div className="filter-section border-top">
            <h3>BRAND / EXPLORE</h3>

            <select
              className="brand-dropdown"
              value={selectedBrand}
              onChange={handleBrandChange}
            >
              <option value="All brands">All brands</option>

              <optgroup label="YOUR BRANDS">
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </optgroup>

              <optgroup label="EXPLORE PAGES">
                <option value="__page:/shop">
                  All Products
                </option>

                <option value="__page:/trending">
                  Trending Now
                </option>

                <option value="__page:/flash-deals">
                  Flash Deals
                </option>

                <option value="__page:/best-sellers">
                  Best Sellers
                </option>

                <option value="__page:/top-deals">
                  Today's Top Deals
                </option>
              </optgroup>
            </select>
          </div>

          <button
            className="clear-filters-btn"
            onClick={() => {
              setSelectedCategory("All Categories");
              setSelectedBrand("All brands");
              setSortOrder("featured");
              resetPage();
            }}
          >
            <RefreshCw size={14} />
            Clear filters
          </button>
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

              const discount = calculateDiscount(price, oldPrice);

              const name = getProductName(product);
              const image = images[0];

              const soldOut = getProductStock(product) <= 0;
              const tag = getProductTag(product);

              return (
                <article
                  className="product-card"
                  key={
                    product.product_id ||
                    product.id ||
                    `${name}-${index}`
                  }
                >
                  <div className="product-image-wrapper">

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
                      <div className="shop-product-no-image">
                        <ShoppingBag size={28} />
                        <span>No image available</span>
                      </div>
                    )}

                    <span className="card-tag">{tag}</span>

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

                    <h3 className="product-name">{name}</h3>

                    {product.description && (
                      <p className="shop-product-description">
                        {product.description}
                      </p>
                    )}

                    <div className="price-action">
                      <div className="price-wrap">
                        <span className="current-price">
                          ₹{price.toLocaleString("en-IN")}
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
                        title={
                          soldOut
                            ? "Out of stock"
                            : "Cart integration will be connected separately"
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="shop-all-empty">
              <ShoppingBag size={35} />
              <h3>No products found</h3>

              <p>
                No published products are available in this category yet.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All Categories");
                  setSelectedBrand("All brands");
                  resetPage();
                }}
              >
                View all products
              </button>
            </div>
          )}
        </main>
      </div>

      {/* PAGINATION */}

      {!loading && !loadError && totalPages > 1 && (
        <div className="pagination-container">

          <button
            className="pagination-arrow"
            onClick={() => changePage(validPage - 1)}
            disabled={validPage === 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={18} />
            Previous
          </button>

          <div className="pagination-numbers">
            {getPageNumbers().map((page) => (
              <button
                key={page}
                className={`pagination-number ${
                  validPage === page ? "active" : ""
                }`}
                onClick={() => changePage(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            className="pagination-arrow"
            onClick={() => changePage(validPage + 1)}
            disabled={validPage === totalPages}
            aria-label="Next page"
          >
            Next
            <ChevronRight size={18} />
          </button>

        </div>
      )}

      {!loading && !loadError && filteredProducts.length > 0 && (
        <p className="pagination-info">
          Page {validPage} of {totalPages}
        </p>
      )}
    </div>
  );
};

export default ShopAll;
