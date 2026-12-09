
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

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.users)) return data.users;
  return [];
};

// ==========================================
// STOCK STATUS
// ==========================================

const isProductOutOfStock = (product) => {
  const stock =
    product.stock_quantity ??
    product.stock ??
    null;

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
// SELLER CHECK
// ==========================================

const isSeller = (user) => {
  const role = getUserRole(user);

  return (
    role === "seller" ||
    role === "vendor" ||
    user.is_seller === true ||
    user.is_vendor === true
  );
};

// ==========================================
// AFFILIATE CHECK
// ==========================================

const isAffiliate = (user) => {
  const role = getUserRole(user);

  return (
    role === "affiliate" ||
    role === "affiliater" ||
    role === "affiliate marketer" ||
    user.is_affiliate === true ||
    user.is_affiliater === true
  );
};

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function AdminDashboard({ user, onLogout }) {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  // Backend data
  const [productsList, setProductsList] = useState([]);
  const [usersList, setUsersList] = useState([]);

  // Loading
  const [productsLoading, setProductsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);

  // Errors
  const [productsError, setProductsError] = useState("");
  const [usersError, setUsersError] = useState("");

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
    { name: "Categories", icon: Tags },
    { name: "Total Users", icon: Users },
    { name: "Profile", icon: UserRound },
  ];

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
      const token = sessionStorage.getItem("zaylo_access_token");

      if (!token) {
        throw new Error("Admin login token not found. Please login again.");
      }

      const response = await fetch(
        `${API_BASE_URL}/users/admin/users/`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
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

      setUsersList(getArray(data));
    } catch (error) {
      console.error("Users API Error:", error);
      setUsersError(error.message || "Unable to load users.");
      setUsersList([]);
    } finally {
      setUsersLoading(false);
    }
  };

  // ========================================
  // LOAD DASHBOARD DATA
  // ========================================

  useEffect(() => {
    loadProducts();
    loadUsers();
  }, []);

  // ========================================
  // CATEGORIES COUNT
  // ========================================

  const categoriesList = useMemo(() => {
    const categories = productsList
      .map((product) => product.category)
      .filter(Boolean)
      .map((category) => category.trim());

    return [...new Set(categories)].sort();
  }, [productsList]);

  // ========================================
  // OUT OF STOCK COUNT
  // ========================================

  const outOfStockProducts = useMemo(() => {
    return productsList.filter(isProductOutOfStock);
  }, [productsList]);

  // ========================================
  // SELLERS COUNT
  // ========================================

  const sellersList = useMemo(() => {
    return usersList.filter(isSeller);
  }, [usersList]);

  // ========================================
  // AFFILIATES COUNT
  // ========================================

  const affiliatesList = useMemo(() => {
    return usersList.filter(isAffiliate);
  }, [usersList]);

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
  };

  // ========================================
  // REFRESH DASHBOARD
  // ========================================

  const refreshDashboard = async () => {
    await Promise.all([loadProducts(), loadUsers()]);
  };

  // ========================================
  // PRODUCT SUBMISSION SUCCESS
  // ========================================

  const handleProductSubmitted = async () => {
    await loadProducts();
    setActive("Products");
  };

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
                Here's what's happening with your store today.
              </p>
            </div>

            <div className="admin-heading-actions">
              <button
                type="button"
                className="dashboard-refresh"
                onClick={refreshDashboard}
                disabled={productsLoading || usersLoading}
                title="Refresh dashboard data"
              >
                <RefreshCw
                  size={15}
                  className={
                    productsLoading || usersLoading
                      ? "refresh-spinning"
                      : ""
                  }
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
              {/* STATISTICS CARDS - SINGLE ROW */}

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
                      : "Registered accounts"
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
                    usersLoading
                      ? "..."
                      : sellersList.length.toLocaleString("en-IN")
                  }
                  change="Registered seller accounts"
                />

                <Stat
                  icon={Handshake}
                  label="Affiliaters"
                  value={
                    usersLoading
                      ? "..."
                      : affiliatesList.length.toLocaleString("en-IN")
                  }
                  change="Registered affiliate accounts"
                />

              </div>

              {/* DASHBOARD PANELS */}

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

                      const outOfStock =
                        isProductOutOfStock(product);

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
                    <span>Sellers</span>
                    <b>
                      {usersLoading ? "..." : sellersList.length}
                    </b>
                  </div>

                  <div className="health-foot">
                    <span>Affiliaters</span>
                    <b>
                      {usersLoading ? "..." : affiliatesList.length}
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
