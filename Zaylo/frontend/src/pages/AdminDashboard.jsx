
import React, { useEffect, useMemo, useState } from "react";
import "./AdminDashboard.css";

import {
  ArrowRight,
  UserRound,
  ShieldCheck,
  Boxes,
  Tags,
  Users,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Plus,
  LayoutDashboard,
  PackageX,
  Store,
  Handshake,
  RefreshCw,
  CheckCircle,
  XCircle,
  FileText,
  ExternalLink,
} from "lucide-react";

import { fetchProducts } from "../utils/store.js";

import {
  Brand,
  ProductDetailsForm,
  AdminProductSubmissions,
  CustomerProductsAdmin,
  Stat,
} from "./StoreComponents.jsx";

// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE_URL = "https://ecommerce-version1-8.onrender.com/api";

// ==========================================
// SAFE ARRAY HELPER
// ==========================================

const getArray = (data, keys = []) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

// ==========================================
// STOCK STATUS
// ==========================================

const isProductOutOfStock = (product) => {
  const stock = product.stock_quantity ?? product.stock ?? null;

  if (stock !== null && stock !== "") {
    return Number(stock) <= 0;
  }

  return product.in_stock === false;
};

// ==========================================
// USER ROLE HELPER
// ==========================================

const getUserRole = (user) => {
  return String(
    user.role ||
    user.user_type ||
    user.account_type ||
    user.profile?.role ||
    user.user_profile?.role ||
    ""
  ).toLowerCase().trim();
};

// ==========================================
// DATE FORMAT
// ==========================================

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ==========================================
// SELLER APPLICATION CARD
// ==========================================

function SellerApplicationCard({
  seller,
  onReview,
  reviewingId,
}) {
  const status = String(seller.status || "Pending").toLowerCase();
  const isPending = status === "pending";
  const isReviewing = reviewingId === seller.id;

  const documents = Array.isArray(seller.verification_documents)
    ? seller.verification_documents
    : [];

  return (
    <article className="seller-application-card">
      <div className="seller-card-header">
        <div>
          <h3>{seller.name || "Seller"}</h3>
          <p>{seller.email || "No email available"}</p>
        </div>

        <span className={`seller-status ${status}`}>
          {seller.status || "Pending"}
        </span>
      </div>

      <div className="seller-details-grid">
        <div className="seller-detail">
          <small>Mobile number</small>
          <b>{seller.mobile || "Not provided"}</b>
        </div>

        <div className="seller-detail">
          <small>Business name</small>
          <b>{seller.business_name || "Not provided"}</b>
        </div>

        <div className="seller-detail">
          <small>Business type</small>
          <b>{seller.business_type || "Not provided"}</b>
        </div>

        <div className="seller-detail">
          <small>GST number</small>
          <b>{seller.gst_number || "Not provided"}</b>
        </div>

        <div className="seller-detail">
          <small>PAN number</small>
          <b>{seller.pan_number || "Not provided"}</b>
        </div>

        <div className="seller-detail">
          <small>Store name</small>
          <b>{seller.store_name || "Not provided"}</b>
        </div>

        <div className="seller-detail">
          <small>Categories</small>
          <b>
            {Array.isArray(seller.categories)
              ? seller.categories.join(", ") || "Not provided"
              : seller.categories || "Not provided"}
          </b>
        </div>

        <div className="seller-detail">
          <small>Application date</small>
          <b>{formatDate(seller.created_at)}</b>
        </div>

        <div className="seller-detail">
          <small>Store address</small>
          <b>{seller.store_address || "Not provided"}</b>
        </div>
      </div>

      {(seller.pan_image || seller.store_logo) && (
        <div className="seller-media-section">
          {seller.pan_image && (
            <div className="seller-media-item">
              <small>PAN card image</small>
              <a
                href={seller.pan_image}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={seller.pan_image}
                  alt="Seller PAN card"
                />
              </a>
            </div>
          )}

          {seller.store_logo && (
            <div className="seller-media-item">
              <small>Store logo</small>
              <a
                href={seller.store_logo}
                target="_blank"
                rel="noreferrer"
              >
                <img
                  src={seller.store_logo}
                  alt="Seller store logo"
                />
              </a>
            </div>
          )}
        </div>
      )}

      <div className="seller-document-list">
        <b>
          <FileText size={13} style={{ verticalAlign: "middle" }} />
          {" "}Verification documents ({documents.length})
        </b>

        {documents.length === 0 ? (
          <small>No additional documents uploaded.</small>
        ) : (
          documents.map((item, index) => {
            const documentUrl =
              typeof item === "string" ? item : item.document;

            return documentUrl ? (
              <a
                key={item.id || index}
                href={documentUrl}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink
                  size={12}
                  style={{ verticalAlign: "middle" }}
                />
                {" "}View document {index + 1}
              </a>
            ) : null;
          })
        )}
      </div>

      {seller.rejection_reason && (
        <div className="seller-rejection-reason">
          **Rejection reason:** {seller.rejection_reason}
        </div>
      )}

      {isPending && (
        <div className="seller-card-actions">
          <button
            type="button"
            className="seller-approve-btn"
            disabled={isReviewing}
            onClick={() => onReview(seller, "approve")}
          >
            <CheckCircle
              size={14}
              style={{ verticalAlign: "middle" }}
            />
            {" "}
            {isReviewing ? "Processing..." : "Approve Seller"}
          </button>

          <button
            type="button"
            className="seller-reject-btn"
            disabled={isReviewing}
            onClick={() => onReview(seller, "reject")}
          >
            <XCircle
              size={14}
              style={{ verticalAlign: "middle" }}
            />
            {" "}
            {isReviewing ? "Processing..." : "Reject"}
          </button>
        </div>
      )}
    </article>
  );
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function AdminDashboard({ user, onLogout }) {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Backend data
  const [productsList, setProductsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [sellersList, setSellersList] = useState([]);
  const [affiliatesList, setAffiliatesList] = useState([]);

  // Loading states
  const [productsLoading, setProductsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [sellersLoading, setSellersLoading] = useState(true);
  const [affiliatesLoading, setAffiliatesLoading] = useState(true);

  // Error states
  const [productsError, setProductsError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [sellersError, setSellersError] = useState("");
  const [affiliatesError, setAffiliatesError] = useState("");

  // Seller application controls
  const [sellerFilter, setSellerFilter] = useState("All");
  const [reviewingId, setReviewingId] = useState(null);
  const [sellerActionMessage, setSellerActionMessage] = useState("");

  // ========================================
  // ADMIN DETAILS
  // ========================================

  const adminUser = {
    name: user?.name || user?.full_name || "Administrator",
    email: user?.email || "admin@zaylo.com",
  };

  // ========================================
  // SIDEBAR NAVIGATION
  // ========================================

  const nav = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Product Details", icon: Plus },
    { name: "Products", icon: Boxes },
    { name: "Requests", icon: ClipboardList },
    { name: "Seller Applications", icon: Store },
    { name: "Categories", icon: Tags },
    { name: "Total Users", icon: Users },
    { name: "Profile", icon: UserRound },
  ];

  // ========================================
  // GET ADMIN TOKEN
  // ========================================

  const getToken = () => {
    const token = sessionStorage.getItem("zaylo_access_token");

    if (!token) {
      throw new Error("Admin login token not found. Please login again.");
    }

    return token;
  };

  // ========================================
  // FETCH PRODUCTS
  // ========================================

  const loadProducts = async () => {
    setProductsLoading(true);
    setProductsError("");

    try {
      const response = await fetchProducts();
      setProductsList(getArray(response));
    } catch (error) {
      console.error("Products API Error:", error);
      setProductsError(error.message || "Unable to load products.");
      setProductsList([]);
    } finally {
      setProductsLoading(false);
    }
  };

  // ========================================
  // FETCH USERS
  // ========================================

  const loadUsers = async () => {
    setUsersLoading(true);
    setUsersError("");

    try {
      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/users/admin/users/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          "Unable to fetch registered users."
        );
      }

      setUsersList(getArray(data, ["users"]));
    } catch (error) {
      console.error("Users API Error:", error);
      setUsersError(error.message || "Unable to load users.");
      setUsersList([]);
    } finally {
      setUsersLoading(false);
    }
  };

  // ========================================
  // FETCH SELLERS
  // ========================================

  const loadSellers = async () => {
    setSellersLoading(true);
    setSellersError("");

    try {
      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/users/admin/sellers/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          "Unable to fetch seller applications."
        );
      }

      setSellersList(getArray(data, ["sellers"]));
    } catch (error) {
      console.error("Sellers API Error:", error);
      setSellersError(error.message || "Unable to load sellers.");
      setSellersList([]);
    } finally {
      setSellersLoading(false);
    }
  };

  // ========================================
  // FETCH AFFILIATES
  // ========================================

  const loadAffiliates = async () => {
    setAffiliatesLoading(true);
    setAffiliatesError("");

    try {
      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/users/admin/affiliates/`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          "Unable to fetch affiliate accounts."
        );
      }

      setAffiliatesList(getArray(data, ["affiliates"]));
    } catch (error) {
      console.error("Affiliates API Error:", error);
      setAffiliatesError(error.message || "Unable to load affiliates.");
      setAffiliatesList([]);
    } finally {
      setAffiliatesLoading(false);
    }
  };

  // ========================================
  // LOAD DASHBOARD DATA
  // ========================================

  useEffect(() => {
    loadProducts();
    loadUsers();
    loadSellers();
    loadAffiliates();
  }, []);

  // ========================================
  // CATEGORIES COUNT
  // ========================================

  const categoriesList = useMemo(() => {
    const categories = productsList
      .map((product) => product.category)
      .filter(Boolean)
      .map((category) => String(category).trim());

    return [...new Set(categories)].sort();
  }, [productsList]);

  // ========================================
  // OUT OF STOCK COUNT
  // ========================================

  const outOfStockProducts = useMemo(() => {
    return productsList.filter(isProductOutOfStock);
  }, [productsList]);

  // ========================================
  // SELLER STATUS COUNTS
  // ========================================

  const pendingSellers = useMemo(
    () => sellersList.filter(
      (seller) => String(seller.status).toLowerCase() === "pending"
    ),
    [sellersList]
  );

  const approvedSellers = useMemo(
    () => sellersList.filter(
      (seller) => String(seller.status).toLowerCase() === "approved"
    ),
    [sellersList]
  );

  // ========================================
  // FILTERED SELLER APPLICATIONS
  // ========================================

  const filteredSellers = useMemo(() => {
    if (sellerFilter === "All") return sellersList;

    return sellersList.filter(
      (seller) =>
        String(seller.status || "").toLowerCase() ===
        sellerFilter.toLowerCase()
    );
  }, [sellersList, sellerFilter]);

  // ========================================
  // RECENT PRODUCTS
  // ========================================

  const recentProducts = useMemo(() => {
    return [...productsList]
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      )
      .slice(0, 4);
  }, [productsList]);

  // ========================================
  // SIDEBAR HANDLER
  // ========================================

  const closeMobileMenu = (name) => {
    setActive(name);
    setMobileOpen(false);

    if (name === "Seller Applications") {
      loadSellers();
    }
  };

  // ========================================
  // REFRESH DASHBOARD
  // ========================================

  const refreshDashboard = async () => {
    await Promise.all([
      loadProducts(),
      loadUsers(),
      loadSellers(),
      loadAffiliates(),
    ]);
  };

  // ========================================
  // PRODUCT SUBMISSION SUCCESS
  // ========================================

  const handleProductSubmitted = async () => {
    await loadProducts();
    setActive("Products");
  };

  // ========================================
  // APPROVE / REJECT SELLER
  // ========================================

  const handleSellerReview = async (seller, decision) => {
    let reason = "";

    if (decision === "reject") {
      reason = window.prompt(
        "Please enter the reason for rejecting this seller application:"
      );

      if (reason === null) return;

      reason = reason.trim();

      if (!reason) {
        window.alert("Please enter a rejection reason.");
        return;
      }
    }

    const confirmed = window.confirm(
      decision === "approve"
        ? `Are you sure you want to approve ${seller.name}'s seller application?`
        : `Are you sure you want to reject ${seller.name}'s seller application?`
    );

    if (!confirmed) return;

    setReviewingId(seller.id);
    setSellerActionMessage("");

    try {
      const token = getToken();

      const response = await fetch(
        `${API_BASE_URL}/users/admin/sellers/${seller.id}/review/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(
            decision === "approve"
              ? { decision: "approve" }
              : { decision: "reject", reason }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          "Unable to update seller application."
        );
      }

      setSellerActionMessage(
        decision === "approve"
          ? `${seller.name} has been approved successfully.`
          : `${seller.name}'s application has been rejected.`
      );

      await loadSellers();
    } catch (error) {
      console.error("Seller Review Error:", error);
      setSellerActionMessage(
        error.message || "Seller review failed. Please try again."
      );
    } finally {
      setReviewingId(null);
    }
  };

  // ========================================
  // ALL DATA LOADING STATE
  // ========================================

  const isRefreshing =
    productsLoading ||
    usersLoading ||
    sellersLoading ||
    affiliatesLoading;

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="admin-shell">

      {/* TOP NAVBAR */}

      <header className="admin-top">
        <div className="admin-brand">
          <Brand light />
          <span>ADMIN CONSOLE</span>
        </div>

        <div className="admin-top-right">
          <span className="admin-secure">
            <ShieldCheck size={15} />
            Secure workspace
          </span>

          <span className="admin-avatar">
            {adminUser.name.charAt(0).toUpperCase()}
          </span>

          <b>{adminUser.name}</b>

          <button
            type="button"
            className="logout-btn light-logout"
            onClick={onLogout}
          >
            <LogOut size={15} />
            Logout
          </button>

          <button
            type="button"
            className="mobile-menu-btn admin-menu-btn"
            onClick={() => setMobileOpen((previous) => !previous)}
            aria-label="Toggle admin menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <div className="admin-layout">

        {/* SIDEBAR */}

        <aside
          className={`admin-sidebar ${
            mobileOpen ? "menu-open" : ""
          }`}
        >
          <div className="admin-side-title">
            WORKSPACE
          </div>

          {nav.map(({ name, icon: Icon }) => (
            <button
              type="button"
              key={name}
              className={
                active === name
                  ? "admin-link active"
                  : "admin-link"
              }
              onClick={() => closeMobileMenu(name)}
            >
              <Icon size={18} />
              <span>{name}</span>
              <ChevronRight size={15} />
            </button>
          ))}

          <div className="admin-side-bottom">
            <span className="admin-live-dot"></span>
            System operational
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <main className="admin-main">

          {/* PAGE HEADING */}

          <div className="admin-heading">
            <div>
              <span className="eyebrow">
                ZAYLO / ADMINISTRATION
              </span>

              <h1>{active}</h1>

              <p>
                {active === "Seller Applications"
                  ? "Review and manage seller registration applications."
                  : "Here's what's happening with your store today."}
              </p>
            </div>

            <div className="admin-heading-actions">
              <button
                type="button"
                className="dashboard-refresh"
                onClick={refreshDashboard}
                disabled={isRefreshing}
                title="Refresh dashboard data"
              >
                <RefreshCw
                  size={15}
                  className={isRefreshing ? "refresh-spinning" : ""}
                />
                Refresh
              </button>

              <div className="date-pill">
                ✦ &nbsp; Store overview
              </div>
            </div>
          </div>

          {/* DASHBOARD */}

          {active === "Dashboard" && (
            <>
              <div className="stats-grid">

                <Stat
                  icon={Boxes}
                  label="Total Products"
                  value={
                    productsLoading
                      ? "..."
                      : productsList.length.toLocaleString("en-IN")
                  }
                  change={
                    productsError
                      ? "Unable to load products"
                      : "Products from database"
                  }
                />

                <Stat
                  icon={Tags}
                  label="Categories"
                  value={
                    productsLoading
                      ? "..."
                      : categoriesList.length.toLocaleString("en-IN")
                  }
                  change="Unique product categories"
                />

                <Stat
                  icon={Users}
                  label="Total Users"
                  value={
                    usersLoading
                      ? "..."
                      : usersList.length.toLocaleString("en-IN")
                  }
                  change={
                    usersError
                      ? "Unable to load users"
                      : "Registered customer accounts"
                  }
                />

                <Stat
                  icon={PackageX}
                  label="Out of Stock"
                  value={
                    productsLoading
                      ? "..."
                      : outOfStockProducts.length.toLocaleString("en-IN")
                  }
                  change="Products with zero stock"
                />

                <Stat
                  icon={Store}
                  label="Sellers"
                  value={
                    sellersLoading
                      ? "..."
                      : sellersList.length.toLocaleString("en-IN")
                  }
                  change={
                    sellersError
                      ? "Unable to load sellers"
                      : `${pendingSellers.length} pending applications`
                  }
                />

                <Stat
                  icon={Handshake}
                  label="Affiliaters"
                  value={
                    affiliatesLoading
                      ? "..."
                      : affiliatesList.length.toLocaleString("en-IN")
                  }
                  change={
                    affiliatesError
                      ? "Unable to load affiliates"
                      : "Registered affiliate accounts"
                  }
                />

              </div>

              <div className="admin-panels">

                {/* RECENT PRODUCTS */}

                <section className="admin-panel">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">
                        STORE ACTIVITY
                      </span>

                      <h2>Recent products</h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActive("Products")}
                    >
                      View all
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  {productsLoading ? (
                    <p className="panel-muted">
                      Loading products from database...
                    </p>
                  ) : productsError ? (
                    <p className="panel-muted">
                      {productsError}
                    </p>
                  ) : recentProducts.length === 0 ? (
                    <p className="panel-muted">
                      No products added yet.
                    </p>
                  ) : (
                    recentProducts.map((product, index) => {
                      const price =
                        product.selling_price ??
                        product.present_price ??
                        0;

                      const outOfStock = isProductOutOfStock(product);

                      return (
                        <div
                          className="request-item"
                          key={
                            product.id ||
                            product.product_id ||
                            index
                          }
                        >
                          <span className="request-icon">
                            <Boxes size={17} />
                          </span>

                          <div>
                            <b>
                              {product.product_name ||
                                product.name ||
                                "Untitled Product"}
                            </b>

                            <small>
                              {product.category || "Uncategorized"}
                              {" · ₹"}
                              {Number(price).toLocaleString("en-IN")}
                            </small>
                          </div>

                          <span
                            className={`status-pill ${
                              outOfStock
                                ? "status-out-stock"
                                : "status-available"
                            }`}
                          >
                            {outOfStock ? "Out of Stock" : "Available"}
                          </span>
                        </div>
                      );
                    })
                  )}
                </section>

                {/* STORE HEALTH */}

                <section className="admin-panel store-health">
                  <span className="eyebrow">
                    STORE HEALTH
                  </span>

                  <h2>Store overview</h2>

                  <p>
                    Monitor your products, sellers and affiliate
                    accounts from one place.
                  </p>

                  <div className="health-meter">
                    <span></span>
                  </div>

                  <div className="health-foot">
                    <span>Store status</span>
                    <b>
                      <i></i>
                      Active
                    </b>
                  </div>

                  <div className="health-foot">
                    <span>Out of stock products</span>
                    <b>
                      {productsLoading
                        ? "..."
                        : outOfStockProducts.length}
                    </b>
                  </div>

                  <div className="health-foot">
                    <span>Pending sellers</span>
                    <b>
                      {sellersLoading ? "..." : pendingSellers.length}
                    </b>
                  </div>

                  <div className="health-foot">
                    <span>Affiliaters</span>
                    <b>
                      {affiliatesLoading ? "..." : affiliatesList.length}
                    </b>
                  </div>
                </section>

              </div>
            </>
          )}

          {/* ADD PRODUCT */}

          {active === "Product Details" && (
            <ProductDetailsForm
              user={adminUser}
              creatorRole="admin"
              onSubmitted={handleProductSubmitted}
            />
          )}

          {/* REQUESTS */}

          {active === "Requests" && (
            <AdminProductSubmissions title="Product activity" />
          )}

          {/* ALL PRODUCTS */}

          {active === "Products" && (
            <CustomerProductsAdmin />
          )}

          {/* SELLER APPLICATIONS */}

          {active === "Seller Applications" && (
            <section className="seller-applications">

              <div className="seller-filter-bar">
                <div>
                  <span className="eyebrow">SELLER MANAGEMENT</span>
                  <h2 style={{ margin: "6px 0", color: "#064e3b" }}>
                    Seller applications
                  </h2>
                  <p className="panel-muted">
                    Review seller details and approve or reject applications.
                  </p>
                </div>

                <div className="seller-filter-buttons">
                  {["All", "Pending", "Approved", "Rejected"].map(
                    (filter) => (
                      <button
                        type="button"
                        key={filter}
                        className={
                          sellerFilter === filter ? "active" : ""
                        }
                        onClick={() => setSellerFilter(filter)}
                      >
                        {filter}
                        {" "}
                        (
                        {filter === "All"
                          ? sellersList.length
                          : sellersList.filter(
                              (seller) =>
                                String(seller.status || "").toLowerCase() ===
                                filter.toLowerCase()
                            ).length}
                        )
                      </button>
                    )
                  )}
                </div>
              </div>

              {sellerActionMessage && (
                <p className="panel-muted" role="status">
                  {sellerActionMessage}
                </p>
              )}

              {sellersLoading ? (
                <div className="seller-empty-state">
                  Loading seller applications...
                </div>
              ) : sellersError ? (
                <div className="seller-empty-state">
                  {sellersError}
                  <br />
                  <button
                    type="button"
                    className="dashboard-refresh"
                    style={{ marginTop: 14 }}
                    onClick={loadSellers}
                  >
                    <RefreshCw size={14} />
                    Try again
                  </button>
                </div>
              ) : filteredSellers.length === 0 ? (
                <div className="seller-empty-state">
                  {sellerFilter === "All"
                    ? "No seller applications found."
                    : `No ${sellerFilter.toLowerCase()} seller applications found.`}
                </div>
              ) : (
                <div className="seller-applications-grid">
                  {filteredSellers.map((seller) => (
                    <SellerApplicationCard
                      key={seller.id}
                      seller={seller}
                      onReview={handleSellerReview}
                      reviewingId={reviewingId}
                    />
                  ))}
                </div>
              )}

            </section>
          )}

          {/* CATEGORIES */}

          {active === "Categories" && (
            <section className="admin-panel full-panel">
              <h2>Store categories</h2>

              {productsLoading ? (
                <p className="panel-muted">
                  Loading categories...
                </p>
              ) : productsError ? (
                <p className="panel-muted">
                  {productsError}
                </p>
              ) : categoriesList.length === 0 ? (
                <p className="panel-muted">
                  No product categories available yet.
                </p>
              ) : (
                <div className="admin-category-list">
                  {categoriesList.map((category, index) => (
                    <div key={category}>
                      <span>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <b>{category}</b>
                      <small>Active</small>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TOTAL USERS */}

          {active === "Total Users" && (
            <section className="admin-panel full-panel">
              <h2>Registered users</h2>

              {usersLoading ? (
                <p className="panel-muted">
                  Loading registered users...
                </p>
              ) : usersError ? (
                <p className="panel-muted">
                  {usersError}
                </p>
              ) : usersList.length === 0 ? (
                <p className="panel-muted">
                  No registered users found.
                </p>
              ) : (
                usersList.map((customer) => (
                  <div
                    className="request-item"
                    key={customer.id}
                  >
                    <span className="request-icon">
                      <UserRound size={17} />
                    </span>

                    <div>
                      <b>{customer.name || "User"}</b>
                      <small>
                        {customer.email || "No email available"}
                      </small>
                      {customer.phone && (
                        <small>Phone: {customer.phone}</small>
                      )}
                      <small>
                        Role: {getUserRole(customer) || "Customer"}
                      </small>
                    </div>

                    <span className="status-pill">
                      {customer.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                ))
              )}
            </section>
          )}

          {/* ADMIN PROFILE */}

          {active === "Profile" && (
            <section className="admin-panel full-panel">
              <h2>Administrator profile</h2>

              <div className="profile-panel">
                <div>
                  <small>Administrator</small>
                  <b>{adminUser.name}</b>
                </div>

                <div>
                  <small>Email</small>
                  <b>{adminUser.email}</b>
                </div>

                <div>
                  <small>Access level</small>
                  <b>Store administrator</b>
                </div>
              </div>
            </section>
          )}

        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
