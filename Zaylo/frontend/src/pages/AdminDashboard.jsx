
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
} from "lucide-react";

import {
  fetchProducts,
} from "../utils/store.js";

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

const API_BASE_URL = "http://127.0.0.1:8000/api";


// ==========================================
// SAFE ARRAY HELPER
// ==========================================

const getArray = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.users)) {
    return data.users;
  }

  return [];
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

  // Loading states
  const [productsLoading, setProductsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);

  // Error states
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
  // FETCH PRODUCTS FROM DJANGO
  // ========================================

  const loadProducts = async () => {

    setProductsLoading(true);
    setProductsError("");

    try {

      const response = await fetchProducts();

      const products = getArray(response);

      setProductsList(products);

    } catch (error) {

      console.error("Products API Error:", error);

      setProductsError(
        error.message || "Unable to load products."
      );

      setProductsList([]);

    } finally {

      setProductsLoading(false);

    }
  };


  // ========================================
  // FETCH REGISTERED USERS FROM DJANGO
  // ========================================

  const loadUsers = async () => {

    setUsersLoading(true);
    setUsersError("");

    try {

      const token = sessionStorage.getItem(
        "zaylo_access_token"
      );

      if (!token) {
        throw new Error(
          "Admin login token not found. Please login again."
        );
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

      setUsersError(
        error.message || "Unable to load users."
      );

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
  // CALCULATE DASHBOARD STATISTICS
  // ========================================

  const categoriesList = useMemo(() => {

    const categories = productsList
      .map((product) => product.category)
      .filter(Boolean);

    return [...new Set(
      categories.map((category) => category.trim())
    )].sort();

  }, [productsList]);


  // Backend Product model uses Boolean status.
  // false = unpublished product.

  const pendingProducts = productsList.filter(
    (product) => product.status === false
  );


  // Latest products first

  const recentProducts = [...productsList]
    .sort((a, b) => {
      return new Date(b.created_at || 0) -
        new Date(a.created_at || 0);
    })
    .slice(0, 4);


  // ========================================
  // SIDEBAR HANDLER
  // ========================================

  const closeMobileMenu = (name) => {

    setActive(name);
    setMobileOpen(false);

  };


  // ========================================
  // REFRESH AFTER PRODUCT SUBMISSION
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

      {/* ================================= */}
      {/* TOP NAVBAR */}
      {/* ================================= */}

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
            onClick={() => setMobileOpen(
              (previous) => !previous
            )}
            aria-label="Toggle admin menu"
            aria-expanded={mobileOpen}
          >

            {mobileOpen ? <X /> : <Menu />}

          </button>

        </div>

      </header>


      <div className="admin-layout">

        {/* ================================= */}
        {/* SIDEBAR */}
        {/* ================================= */}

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


        {/* ================================= */}
        {/* MAIN CONTENT */}
        {/* ================================= */}

        <main className="admin-main">


          {/* ================================= */}
          {/* PAGE HEADING */}
          {/* ================================= */}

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


            <div className="date-pill">
              ✦ &nbsp; Store overview
            </div>

          </div>


          {/* ================================= */}
          {/* DASHBOARD OVERVIEW */}
          {/* ================================= */}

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
                  label="Total Number of Users"
                  value={
                    usersLoading
                      ? "..."
                      : usersList.length.toLocaleString("en-IN")
                  }
                  change={
                    usersError
                      ? "Unable to load users"
                      : "Registered customers"
                  }
                />


                <Stat
                  icon={ClipboardList}
                  label="Unpublished Products"
                  value={
                    productsLoading
                      ? "..."
                      : pendingProducts.length.toLocaleString("en-IN")
                  }
                  change="Products with inactive status"
                />

              </div>


              {/* ================================= */}
              {/* DASHBOARD PANELS */}
              {/* ================================= */}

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
                        product.selling_price ||
                        product.present_price ||
                        0;

                      const isPublished =
                        product.status === true;

                      return (

                        <div
                          className="request-item"
                          key={product.id || product.product_id || index}
                        >

                          <span className="request-icon">

                            <Boxes size={17} />

                          </span>


                          <div>

                            <b>
                              {product.product_name || "Untitled Product"}
                            </b>

                            <small>

                              {product.category || "Uncategorized"}

                              {" · ₹"}

                              {Number(price).toLocaleString("en-IN")}

                            </small>

                          </div>


                          <span className="status-pill">

                            {isPublished ? "Published" : "Unpublished"}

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

                  <h2>Looking good.</h2>

                  <p>
                    Your storefront is ready for the next great order.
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

                </section>

              </div>

            </>

          )}


          {/* ================================= */}
          {/* ADD PRODUCT */}
          {/* ================================= */}

          {active === "Product Details" && (

            <ProductDetailsForm
              user={adminUser}
              creatorRole="admin"
              onSubmitted={handleProductSubmitted}
            />

          )}


          {/* ================================= */}
          {/* PRODUCT REQUESTS / ACTIVITY */}
          {/* ================================= */}

          {active === "Requests" && (

            <AdminProductSubmissions
              title="Product activity"
            />

          )}


          {/* ================================= */}
          {/* ALL PRODUCTS */}
          {/* ================================= */}

          {active === "Products" && (

            <CustomerProductsAdmin />

          )}


          {/* ================================= */}
          {/* CATEGORIES */}
          {/* ================================= */}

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


          {/* ================================= */}
          {/* TOTAL USERS */}
          {/* ================================= */}

          {active === "Total Users" && (

            <section className="admin-panel full-panel">

              <h2>Registered customers</h2>


              {usersLoading ? (

                <p className="panel-muted">
                  Loading registered customers...
                </p>

              ) : usersError ? (

                <p className="panel-muted">
                  {usersError}
                </p>

              ) : usersList.length === 0 ? (

                <p className="panel-muted">
                  No registered customers found.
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

                      <b>
                        {customer.name || "Customer"}
                      </b>

                      <small>
                        {customer.email || "No email available"}
                      </small>

                      {customer.phone && (

                        <small>
                          Phone: {customer.phone}
                        </small>

                      )}

                    </div>


                    <span className="status-pill">

                      {customer.is_active ? "Active" : "Inactive"}

                    </span>

                  </div>

                ))

              )}

            </section>

          )}


          {/* ================================= */}
          {/* ADMIN PROFILE */}
          {/* ================================= */}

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
