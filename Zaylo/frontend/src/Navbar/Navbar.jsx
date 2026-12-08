
import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  House, LayoutGrid, Tag, ChevronDown, Search, Heart,
  ShoppingCart, UserRound, User, Package, Settings, LogOut,
  Menu, X, Bell, CheckCheck, MapPin, LocateFixed, Loader2, Check,
  Globe,
} from "lucide-react";

import "./Navbar.css";

const categories = [
  ["Fashion", "👗"],
  ["Footwear", "👟"],
  ["Electronics", "🎧"],
  ["Home & Living", "🛋️"],
  ["Beauty", "🧴"],
  ["Accessories", "👜"],
  ["Mobiles", "📱"],
  ["Kitchen", "🍳"],
];

const LOCATION_STORAGE_KEY = "zaylo_user_location";

function Navbar({
  user,
  search = "",
  setSearch,
  wishlist = [],
  cartCount = 0,
  onLogout,
  onLocationChange,
  notifications = [],
}) {
  const { t, i18n } = useTranslation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [readNotifications, setReadNotifications] = useState([]);

  const [userLocation, setUserLocation] = useState(() => {
    if (user?.location) return user.location;
    try {
      const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [manualLocation, setManualLocation] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = notifications.filter(
    (item) => !item.isRead && !readNotifications.includes(item.id)
  ).length;

  const handleLanguageChange = (e) => {
    const selectedLanguage = e.target.value;
    i18n.changeLanguage(selectedLanguage);
    localStorage.setItem("zaylo_language", selectedLanguage);
  };

  useEffect(() => {
    if (user?.location) {
      setUserLocation(user.location);
    }
  }, [user?.location]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCategoryOpen(false);
    setProfileOpen(false);
    setNotificationOpen(false);
    setLocationOpen(false);
  }, [location.pathname]);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setCategoryOpen(false);
    setProfileOpen(false);
    setNotificationOpen(false);
    setLocationOpen(false);
  };

  const saveLocationToProfile = (newLoc) => {
    setUserLocation(newLoc);
    setLocationError("");

    try {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(newLoc));
    } catch (err) {
      console.error("Failed to cache location:", err);
    }

    onLocationChange?.(newLoc);
  };

  const handleUseLiveLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support live location.");
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          const data = await res.json();
          const addr = data?.address || {};

          const city =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.state_district ||
            addr.county ||
            "Current Location";

          const area = addr.suburb || addr.neighbourhood || addr.road || "";
          const pincode = addr.postcode || "";
          const state = addr.state || "";

          const liveLoc = {
            city,
            area,
            state,
            pincode,
            latitude,
            longitude,
            fullAddress: data?.display_name || `${city} ${pincode}`.trim(),
            isLive: true,
            updatedAt: new Date().toISOString(),
          };

          saveLocationToProfile(liveLoc);
          setLocationOpen(false);
        } catch {
          setLocationError("Could not fetch address details. Please try again.");
        } finally {
          setLocationLoading(false);
        }
      },
      (err) => {
        setLocationLoading(false);

        if (err.code === err.PERMISSION_DENIED) {
          setLocationError("Location permission denied. Please allow access.");
        } else {
          setLocationError("Unable to detect your location. Try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleManualLocationSubmit = (e) => {
    e.preventDefault();

    const trimmed = manualLocation.trim();
    if (!trimmed) return;

    const customLoc = {
      city: trimmed,
      area: "",
      state: "",
      pincode: "",
      fullAddress: trimmed,
      isLive: false,
      updatedAt: new Date().toISOString(),
    };

    saveLocationToProfile(customLoc);
    setManualLocation("");
    setLocationOpen(false);
  };

  const handleCategoryClick = (category) => {
    closeMenus();
    navigate("/shop", {
      state: { selectedCategory: category },
    });
  };

  const handleWishlistClick = () => {
    closeMenus();
    document
      .querySelector(".featured-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogout = () => {
    closeMenus();
    onLogout?.();
  };

  const handleNotificationClick = (notification) => {
    setReadNotifications((previous) =>
      previous.includes(notification.id)
        ? previous
        : [...previous, notification.id]
    );

    if (notification.link) {
      closeMenus();
      navigate(notification.link);
    }
  };

  const markAllAsRead = () => {
    setReadNotifications((previous) => [
      ...new Set([...previous, ...notifications.map((item) => item.id)]),
    ]);
  };

  const firstName = (user?.name || "Customer").trim().split(" ")[0];

  const displayLocation = userLocation
    ? `${userLocation.city}${userLocation.pincode ? ` ${userLocation.pincode}` : ""}`
    : t("selectLocation", { defaultValue: "Select location" });

  return (
    <header className="dashboard-header customer-navbar">
      {/* BRAND + LOCATION */}
      <div className="navbar-brand-group">
        <Link
          to="/home"
          className="brand"
          aria-label="ZAYLO home"
          onClick={closeMenus}
        >
          <span className="brand-icon">Z</span>
          <span>ZAYLO</span>
        </Link>

        <div className="navbar-location-wrap">
          <button
            type="button"
            className="navbar-location-trigger"
            onClick={() => {
              setLocationOpen(!locationOpen);
              setCategoryOpen(false);
              setProfileOpen(false);
              setNotificationOpen(false);
            }}
            aria-expanded={locationOpen}
            title={userLocation?.fullAddress || "Choose your location"}
          >
            <MapPin size={18} className="location-pin-icon" />
            <span className="location-text-group">
              <small>
                {t("deliverTo", { defaultValue: "Deliver to" })} {firstName}
              </small>
              <strong>{displayLocation}</strong>
            </span>
          </button>

          {locationOpen && (
            <div className="navbar-location-dropdown">
              <div className="location-dropdown-header">
                <h3>{t("chooseLocation", { defaultValue: "Choose your location" })}</h3>
                <p>
                  {t("deliveryInfo", {
                    defaultValue: "Delivery options and speeds may vary by location",
                  })}
                </p>
              </div>

              {userLocation && (
                <div className="current-saved-location">
                  <Check size={15} />
                  <span>
                    <strong>{t("saved", { defaultValue: "Saved:" })}</strong>{" "}
                    {userLocation.area ? `${userLocation.area}, ` : ""}
                    {userLocation.city}
                    {userLocation.pincode ? ` - ${userLocation.pincode}` : ""}
                  </span>
                </div>
              )}

              <button
                type="button"
                className="use-live-location-btn"
                onClick={handleUseLiveLocation}
                disabled={locationLoading}
              >
                {locationLoading ? (
                  <>
                    <Loader2 size={16} className="spin-icon" />
                    <span>{t("detectingLocation", { defaultValue: "Detecting live location..." })}</span>
                  </>
                ) : (
                  <>
                    <LocateFixed size={16} />
                    <span>{t("liveLocation", { defaultValue: "Use Live Location" })}</span>
                  </>
                )}
              </button>

              {locationError && (
                <p className="location-error-msg">{locationError}</p>
              )}

              <form
                className="manual-location-form"
                onSubmit={handleManualLocationSubmit}
              >
                <input
                  type="text"
                  placeholder={t("enterCity", { defaultValue: "Or enter city / pincode" })}
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                />
                <button type="submit">
                  {t("apply", { defaultValue: "Apply" })}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE MENU */}
      <button
        className="mobile-nav-toggle"
        type="button"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={mobileMenuOpen}
      >
        {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {/* NAVIGATION */}
      <nav
        className={`customer-main-nav ${mobileMenuOpen ? "mobile-open" : ""}`}
      >
        <NavLink
          to="/home"
          className={({ isActive }) =>
            `customer-nav-link ${isActive ? "active" : ""}`
          }
          onClick={closeMenus}
        >
          <House size={17} />
          {t("home", { defaultValue: "Home" })}
        </NavLink>

        <NavLink
          to="/shop"
          className={({ isActive }) =>
            `customer-nav-link ${isActive ? "active" : ""}`
          }
          onClick={closeMenus}
        >
          <LayoutGrid size={17} />
          {t("shopAll", { defaultValue: "Shop All" })}
        </NavLink>

        <NavLink
          to="/flash-deals"
          className={({ isActive }) =>
            `customer-nav-link ${isActive ? "active" : ""}`
          }
          onClick={closeMenus}
        >
          <Tag size={17} />
          {t("deals", { defaultValue: "Deals" })}
        </NavLink>

        {/* CATEGORIES */}
        <div className="customer-nav-dropdown">
          <button
            type="button"
            className="customer-nav-link nav-dropdown-trigger"
            onClick={() => {
              setCategoryOpen(!categoryOpen);
              setProfileOpen(false);
              setNotificationOpen(false);
              setLocationOpen(false);
            }}
            aria-expanded={categoryOpen}
          >
            <LayoutGrid size={17} />
            {t("categories", { defaultValue: "Categories" })}
            <ChevronDown size={15} />
          </button>

          {categoryOpen && (
            <div className="nav-category-menu">
              {categories.map(([name, emoji]) => (
                <button
                  type="button"
                  key={name}
                  onClick={() => handleCategoryClick(name)}
                >
                  <span>{emoji}</span>
                  {t(`category${name.replace(/[^a-zA-Z]/g, "")}`, {
                    defaultValue: name,
                  })}
                  <span className="category-chevron">›</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* ACTIONS */}
      <div className="customer-navbar-actions">

        {/* LANGUAGE SELECTOR */}
        <div className="navbar-language-wrap">
          <Globe size={17} className="navbar-language-icon" />
          <select
            className="navbar-language-select"
            value={i18n.resolvedLanguage || "en"}
            onChange={handleLanguageChange}
            aria-label={t("language", { defaultValue: "Language" })}
            title={t("language", { defaultValue: "Language" })}
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>

        {/* SEARCH */}
        <label className="customer-search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder={t("search", { defaultValue: "Search products..." })}
            value={search}
            onChange={(e) => setSearch?.(e.target.value)}
          />
        </label>

        {/* NOTIFICATIONS */}
        <div className="navbar-notification-wrap">
          <button
            className="navbar-icon-button notification-trigger"
            type="button"
            title={t("notifications", { defaultValue: "Notifications" })}
            aria-label={t("notifications", { defaultValue: "Notifications" })}
            aria-expanded={notificationOpen}
            onClick={() => {
              setNotificationOpen(!notificationOpen);
              setProfileOpen(false);
              setCategoryOpen(false);
              setLocationOpen(false);
            }}
          >
            <Bell size={21} />
            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div className="navbar-notification-dropdown">
              <div className="notification-header">
                <div>
                  <h3>{t("notifications", { defaultValue: "Notifications" })}</h3>
                  <p>
                    {unreadCount > 0
                      ? `${unreadCount} ${t("unreadNotifications", { defaultValue: "unread notifications" })}`
                      : t("allCaughtUp", { defaultValue: "You're all caught up!" })}
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="mark-all-read"
                    onClick={markAllAsRead}
                    title={t("markAllRead", { defaultValue: "Mark all as read" })}
                  >
                    <CheckCheck size={16} />
                    <span>{t("markAllRead", { defaultValue: "Mark all read" })}</span>
                  </button>
                )}
              </div>

              <div className="notification-list">
                {notifications.length > 0 ? (
                  notifications.map((notification) => {
                    const isRead =
                      notification.isRead ||
                      readNotifications.includes(notification.id);

                    return (
                      <button
                        type="button"
                        key={notification.id}
                        className={`notification-item ${isRead ? "read" : "unread"}`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <span className="notification-icon">
                          <Bell size={17} />
                        </span>

                        <span className="notification-content">
                          <strong>{notification.title}</strong>
                          <span>{notification.message}</span>
                          {notification.time && <small>{notification.time}</small>}
                        </span>

                        {!isRead && <span className="notification-unread-dot" />}
                      </button>
                    );
                  })
                ) : (
                  <div className="empty-notifications">
                    <span className="empty-bell">
                      <Bell size={28} />
                    </span>
                    <strong>{t("noNotifications", { defaultValue: "No notifications yet" })}</strong>
                    <p>
                      {t("notificationInfo", {
                        defaultValue: "We'll notify you when something new happens.",
                      })}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* WISHLIST */}
        <button
          className="navbar-icon-button"
          type="button"
          title={t("wishlist", { defaultValue: "Wishlist" })}
          onClick={handleWishlistClick}
        >
          <Heart size={21} />
          {wishlist.length > 0 && (
            <span className="navbar-count">{wishlist.length}</span>
          )}
        </button>

        {/* CART */}
        <button
          className="navbar-icon-button"
          type="button"
          title={t("cart", { defaultValue: "Cart" })}
          onClick={() => {
            closeMenus();
            navigate("/cart");
          }}
        >
          <ShoppingCart size={21} />
          <span className="navbar-count">{cartCount}</span>
        </button>

        {/* PROFILE */}
        <div className="customer-profile-wrap">
          <button
            type="button"
            className="customer-profile-trigger"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationOpen(false);
              setCategoryOpen(false);
              setLocationOpen(false);
            }}
            aria-expanded={profileOpen}
          >
            <span className="customer-avatar">
              <UserRound size={19} />
            </span>

            <span className="customer-profile-name">
              {t("welcome", { defaultValue: "Hi" })}, {firstName}
            </span>

            <ChevronDown size={15} />
          </button>

          {profileOpen && (
            <div className="customer-profile-dropdown">
              <div className="profile-dropdown-heading">
                <span className="customer-avatar">
                  <UserRound size={19} />
                </span>

                <span>
                  <strong>{user?.name || t("customer", { defaultValue: "Customer" })}</strong>
                  <small>{user?.email || "Welcome to ZAYLO"}</small>
                  {userLocation && (
                    <small className="profile-saved-location">
                      <MapPin size={11} /> {displayLocation}
                    </small>
                  )}
                </span>
              </div>

              <Link to="/home" onClick={closeMenus}>
                <User size={17} />
                {t("myAccount", { defaultValue: "My Account" })}
              </Link>

              <Link to="/shop" onClick={closeMenus}>
                <Package size={17} />
                {t("myOrders", { defaultValue: "My Orders" })}
              </Link>

              <button type="button" onClick={handleWishlistClick}>
                <Heart size={17} />
                {t("wishlist", { defaultValue: "Wishlist" })}
              </button>

              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  navigate("/cart");
                }}
              >
                <ShoppingCart size={17} />
                {t("myCart", { defaultValue: "My Cart" })}
              </button>

              <Link to="/help-center" onClick={closeMenus}>
                <Settings size={17} />
                {t("settingsHelp", { defaultValue: "Settings & Help" })}
              </Link>

              <button
                className="profile-logout"
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                {t("logout", { defaultValue: "Logout" })}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
