
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  MapPin,
  LocateFixed,
  Loader2,
  Check,
  Bell,
  CheckCheck,
  Heart,
  ShoppingCart,
  UserRound,
  User,
  Package,
  Settings,
  LogOut,
  Globe,
  Megaphone,
  Truck,
  RefreshCw,
} from "lucide-react";
import "./Navbar.css";

const LOCATION_STORAGE_KEY = "zaylo_user_location";
const NOTIFICATION_API =
  "http://127.0.0.1:8000/api/users/notifications/";

const Navbar = ({
  user,
  cartCount = 0,
  wishlistCount = 0,
  notificationCount = 0,
  wishlist = [],
  notifications: propNotifications = [],
  onLogout,
  onLocationChange,
}) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [locationOpen, setLocationOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [notifications, setNotifications] = useState(
    Array.isArray(propNotifications) ? propNotifications : []
  );

  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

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

  const navLinks = [
    [t("shopAll"), "/shop"],
    [t("products"), "/products"],
    [t("fashion"), "/fashion"],
    [t("electronics"), "/electronics"],
    [t("homeLiving"), "/home-living"],
    [t("beauty"), "/beauty"],
    [t("footwear"), "/footwear"],
    [t("accessories"), "/accessories"],
    [t("deals"), "/deals"],
  ];

  const firstName = (user?.name || "Customer").trim().split(" ")[0];

  // BACKEND TOKEN
  const getAuthHeaders = () => {
    const token =
      sessionStorage.getItem("zaylo_access_token") ||
      localStorage.getItem("zaylo_access_token");

    return token
      ? { Authorization: `Bearer ${token}` }
      : {};
  };

  // NORMALIZE BACKEND NOTIFICATION
  const normalizeNotification = (item) => ({
    ...item,
    id: item.id,
    title: item.title || "Notification",
    message: item.message || "",
    type: item.type || item.notification_type || "system",
    isRead: item.is_read ?? item.isRead ?? false,
    time: item.created_at
      ? new Date(item.created_at).toLocaleString()
      : item.time || "",
  });

  // UNREAD COUNT
  const unreadCount = notifications.filter(
    (item) => !(item.is_read ?? item.isRead)
  ).length;

  const displayLocation = userLocation
    ? `${userLocation.city}${userLocation.pincode ? ` ${userLocation.pincode}` : ""}`
    : t("selectLocation", {
        defaultValue: "Select location",
      });

  const totalWishlistCount = wishlist.length || wishlistCount;

  const closeMenus = () => {
    setLocationOpen(false);
    setNotificationOpen(false);
    setProfileOpen(false);
  };

  // FETCH NOTIFICATIONS FROM DJANGO BACKEND
  const fetchNotifications = async () => {
    const token =
      sessionStorage.getItem("zaylo_access_token") ||
      localStorage.getItem("zaylo_access_token");

    if (!token) {
      setNotifications(
        Array.isArray(propNotifications)
          ? propNotifications.map(normalizeNotification)
          : []
      );
      return;
    }

    setNotificationLoading(true);
    setNotificationError("");

    try {
      const response = await fetch(
        `${NOTIFICATION_API}?filter=all`,
        {
          method: "GET",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error("Could not load notifications.");
      }

      const data = await response.json();

      const notificationList = Array.isArray(data.notifications)
        ? data.notifications
        : [];

      setNotifications(
        notificationList.map(normalizeNotification)
      );
    } catch (error) {
      console.error("Notification fetch failed:", error);
      setNotificationError("Unable to load notifications.");

      // Fallback to notifications passed through props.
      if (Array.isArray(propNotifications)) {
        setNotifications(
          propNotifications.map(normalizeNotification)
        );
      }
    } finally {
      setNotificationLoading(false);
    }
  };

  // LOAD NOTIFICATIONS WHEN NAVBAR MOUNTS
  useEffect(() => {
    fetchNotifications();
  }, []);

  // REFRESH WHEN NOTIFICATION DROPDOWN OPENS
  useEffect(() => {
    if (notificationOpen) {
      fetchNotifications();
    }
  }, [notificationOpen]);

  useEffect(() => {
    if (user?.location) {
      setUserLocation(user.location);
    }
  }, [user?.location]);

  useEffect(() => {
    closeMenus();
  }, [location.pathname]);

  // LANGUAGE CHANGE
  const handleLanguageChange = async (event) => {
    const language = event.target.value;

    await i18n.changeLanguage(language);
    localStorage.setItem("zaylo_language", language);

    const token = sessionStorage.getItem("zaylo_access_token");

    if (token) {
      try {
        await fetch("http://127.0.0.1:8000/api/users/language/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ language }),
        });
      } catch (error) {
        console.error("Language update failed:", error);
      }
    }
  };

  // SAVE LOCATION
  const saveLocationToProfile = (newLocation) => {
    setUserLocation(newLocation);
    setLocationError("");

    try {
      localStorage.setItem(
        LOCATION_STORAGE_KEY,
        JSON.stringify(newLocation)
      );
    } catch (error) {
      console.error("Failed to save location:", error);
    }

    onLocationChange?.(newLocation);
  };

  // DETECT CURRENT LOCATION
  const handleUseLiveLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support live location."
      );
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          if (!response.ok) {
            throw new Error("Address lookup failed");
          }

          const data = await response.json();
          const address = data?.address || {};

          const city =
            address.city ||
            address.town ||
            address.village ||
            address.state_district ||
            address.county ||
            "Current Location";

          const area =
            address.suburb ||
            address.neighbourhood ||
            address.road ||
            "";

          const liveLocation = {
            city,
            area,
            state: address.state || "",
            pincode: address.postcode || "",
            latitude,
            longitude,
            fullAddress:
              data?.display_name ||
              `${city} ${address.postcode || ""}`.trim(),
            isLive: true,
            updatedAt: new Date().toISOString(),
          };

          saveLocationToProfile(liveLocation);
          setLocationOpen(false);
        } catch (error) {
          setLocationError(
            "Could not fetch address details. Please try again."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Location permission denied. Please allow access."
          );
        } else {
          setLocationError(
            "Unable to detect your location. Try again."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // MANUAL LOCATION
  const handleManualLocationSubmit = (event) => {
    event.preventDefault();

    const value = manualLocation.trim();
    if (!value) return;

    saveLocationToProfile({
      city: value,
      area: "",
      state: "",
      pincode: "",
      fullAddress: value,
      isLive: false,
      updatedAt: new Date().toISOString(),
    });

    setManualLocation("");
    setLocationOpen(false);
  };

  // MARK ONE NOTIFICATION AS READ IN BACKEND
  const handleNotificationClick = async (notification) => {
    const isRead =
      notification.is_read ?? notification.isRead;

    if (!isRead) {
      try {
        const response = await fetch(
          `${NOTIFICATION_API}${notification.id}/`,
          {
            method: "PATCH",
            headers: {
              ...getAuthHeaders(),
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              is_read: true,
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Could not update notification.");
        }

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id
              ? {
                  ...item,
                  is_read: true,
                  isRead: true,
                }
              : item
          )
        );
      } catch (error) {
        console.error("Mark notification read failed:", error);
      }
    }

    if (notification.link) {
      closeMenus();
      navigate(notification.link);
    }
  };

  // MARK ALL NOTIFICATIONS AS READ IN BACKEND
  const markAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (item) => !(item.is_read ?? item.isRead)
    );

    if (!unreadNotifications.length) return;

    try {
      const results = await Promise.all(
        unreadNotifications.map((item) =>
          fetch(`${NOTIFICATION_API}${item.id}/`, {
            method: "PATCH",
            headers: {
              ...getAuthHeaders(),
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              is_read: true,
            }),
          })
        )
      );

      if (results.some((response) => !response.ok)) {
        throw new Error("Some notifications could not be updated.");
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
          isRead: true,
        }))
      );
    } catch (error) {
      console.error("Mark all notifications failed:", error);
      fetchNotifications();
    }
  };

  // NOTIFICATION ICON
  const getNotificationIcon = (type) => {
    switch (type) {
      case "announcement":
        return Megaphone;

      case "order":
        return Truck;

      case "product":
        return Package;

      default:
        return Bell;
    }
  };

  // VIEW ALL NOTIFICATIONS
  const handleViewAllNotifications = () => {
    closeMenus();
    navigate("/notifications");
  };

  // WISHLIST
  const handleWishlistClick = () => {
    closeMenus();

    if (location.pathname !== "/wishlist") {
      navigate("/wishlist");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    closeMenus();
    onLogout?.();
  };

  return (
    <header className="zaylo-navbar">
      <div className="navbar-main">

        {/* LOGO */}
        <Link to="/home" className="navbar-logo" onClick={closeMenus}>
          ZAYLO<span>.</span>
          <small>E-COMMERCE</small>
        </Link>

        {/* SEARCH */}
        <form
          className="navbar-search"
          onSubmit={(event) => {
            event.preventDefault();
            const value = event.currentTarget.elements.search.value;
            navigate(`/products?search=${encodeURIComponent(value)}`);
          }}
        >
          <input
            name="search"
            type="search"
            placeholder={t("search", {
              defaultValue: "Search products, brands and more...",
            })}
          />
          <button type="submit">⌕</button>
        </form>

        {/* LANGUAGE SELECTOR */}
        <div className="navbar-language-wrap">
          <Globe size={17} />

          <select
            className="navbar-language-select"
            value={i18n.resolvedLanguage || "en"}
            onChange={handleLanguageChange}
            aria-label="Select language"
            title="Select language"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>

        <div className="navbar-actions">

          {/* LOCATION */}
          <div className="navbar-location-wrap">
            <button
              type="button"
              className="nav-action"
              onClick={() => {
                setLocationOpen(!locationOpen);
                setNotificationOpen(false);
                setProfileOpen(false);
              }}
              aria-expanded={locationOpen}
              title={
                userLocation?.fullAddress ||
                t("chooseLocation", {
                  defaultValue: "Choose your location",
                })
              }
            >
              <MapPin size={20} />

              <small>
                {userLocation
                  ? displayLocation
                  : t("location", { defaultValue: "Location" })}
              </small>
            </button>

            {locationOpen && (
              <div className="navbar-location-dropdown">
                <div className="location-dropdown-header">
                  <h3>
                    {t("chooseLocation", {
                      defaultValue: "Choose your location",
                    })}
                  </h3>

                  <p>
                    {t("deliveryInfo", {
                      defaultValue:
                        "Delivery options and speeds may vary by location",
                    })}
                  </p>
                </div>

                {userLocation && (
                  <div className="current-saved-location">
                    <Check size={15} />

                    <span>
                      <strong>Saved: </strong>
                      {userLocation.area
                        ? `${userLocation.area}, `
                        : ""}
                      {userLocation.city}
                      {userLocation.pincode
                        ? ` - ${userLocation.pincode}`
                        : ""}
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
                      Detecting live location...
                    </>
                  ) : (
                    <>
                      <LocateFixed size={16} />
                      Use Live Location
                    </>
                  )}
                </button>

                {locationError && (
                  <p className="location-error-msg">
                    {locationError}
                  </p>
                )}

                <form
                  className="manual-location-form"
                  onSubmit={handleManualLocationSubmit}
                >
                  <input
                    type="text"
                    placeholder="Or enter city / pincode"
                    value={manualLocation}
                    onChange={(event) =>
                      setManualLocation(event.target.value)
                    }
                  />

                  <button type="submit">Apply</button>
                </form>
              </div>
            )}
          </div>

          {/* NOTIFICATIONS */}
          <div className="navbar-notification-wrap">
            <button
              type="button"
              className="nav-action notification-trigger"
              title="Notifications"
              aria-label="Notifications"
              aria-expanded={notificationOpen}
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setLocationOpen(false);
                setProfileOpen(false);
              }}
            >
              <Bell size={21} />

              <small>{t("alerts")}</small>

              {unreadCount > 0 && (
                <b className="nav-count">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </b>
              )}

              {unreadCount === 0 && notificationCount > 0 && (
                <b className="nav-count">
                  {notificationCount > 99 ? "99+" : notificationCount}
                </b>
              )}
            </button>

            {notificationOpen && (
              <div className="navbar-notification-dropdown">

                {/* DROPDOWN HEADER */}
                <div className="notification-header">
                  <div>
                    <h3>
                      {t("notifications", {
                        defaultValue: "Notifications",
                      })}
                    </h3>

                    <p>
                      {unreadCount > 0
                        ? `${unreadCount} unread notifications`
                        : "You're all caught up!"}
                    </p>
                  </div>

                  <div className="notification-header-actions">
                    <button
                      type="button"
                      className="notification-refresh-btn"
                      onClick={fetchNotifications}
                      disabled={notificationLoading}
                      title="Refresh notifications"
                    >
                      <RefreshCw
                        size={16}
                        className={
                          notificationLoading
                            ? "spin-icon"
                            : ""
                        }
                      />
                    </button>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="mark-all-read"
                        onClick={markAllAsRead}
                      >
                        <CheckCheck size={16} />
                        {t("markAllRead", {
                          defaultValue: "Mark all read",
                        })}
                      </button>
                    )}
                  </div>
                </div>

                {/* NOTIFICATION LIST */}
                <div className="notification-list">

                  {notificationLoading && notifications.length === 0 ? (
                    <div className="empty-notifications">
                      <Loader2
                        size={25}
                        className="spin-icon"
                      />
                      <p>Loading notifications...</p>
                    </div>
                  ) : notificationError && notifications.length === 0 ? (
                    <div className="empty-notifications">
                      <Bell size={28} />
                      <strong>{notificationError}</strong>

                      <button
                        type="button"
                        onClick={fetchNotifications}
                      >
                        Try again
                      </button>
                    </div>
                  ) : notifications.length > 0 ? (
                    notifications.slice(0, 6).map((notification) => {
                      const isRead =
                        notification.is_read ??
                        notification.isRead ??
                        false;

                      const Icon = getNotificationIcon(
                        notification.type ||
                        notification.notification_type
                      );

                      return (
                        <button
                          type="button"
                          key={notification.id}
                          className={`notification-item ${
                            isRead ? "read" : "unread"
                          }`}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                        >
                          <span className="notification-icon">
                            <Icon size={18} />
                          </span>

                          <span className="notification-content">
                            <strong>
                              {notification.title}
                            </strong>

                            <span>
                              {notification.message}
                            </span>

                            {notification.time && (
                              <small>
                                {notification.time}
                              </small>
                            )}
                          </span>

                          {!isRead && (
                            <span className="notification-unread-dot" />
                          )}
                        </button>
                      );
                    })
                  ) : (
                    <div className="empty-notifications">
                      <Bell size={28} />

                      <strong>
                        {t("noNotifications", {
                          defaultValue: "No notifications",
                        })}
                      </strong>

                      <p>
                        {t("noNotificationsMessage", {
                          defaultValue:
                            "New updates will appear here.",
                        })}
                      </p>
                    </div>
                  )}

                </div>

                {/* VIEW ALL */}
                <button
                  type="button"
                  className="notification-view-all"
                  onClick={handleViewAllNotifications}
                >
                  View all notifications
                </button>

              </div>
            )}
          </div>

          {/* WISHLIST */}
          <button
            type="button"
            className="nav-action"
            title="Wishlist"
            onClick={handleWishlistClick}
          >
            <Heart size={21} />
            <small>{t("wishlist")}</small>

            {totalWishlistCount > 0 && (
              <b className="nav-count">
                {totalWishlistCount}
              </b>
            )}
          </button>

          {/* CART */}
          <button
            type="button"
            className="nav-action"
            title="Cart"
            onClick={() => {
              closeMenus();
              navigate("/cart");
            }}
          >
            <ShoppingCart size={21} />
            <small>{t("cart")}</small>

            {cartCount > 0 && (
              <b className="nav-count">{cartCount}</b>
            )}
          </button>

          {/* PROFILE */}
          <div className="customer-profile-wrap">
            <button
              type="button"
              className="customer-profile-trigger nav-action"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setLocationOpen(false);
                setNotificationOpen(false);
              }}
              aria-expanded={profileOpen}
              title="Profile"
            >
              <UserRound size={21} />
              <small>{t("profile")}</small>
            </button>

            {profileOpen && (
              <div className="customer-profile-dropdown">
                <div className="profile-dropdown-heading">
                  <span className="customer-avatar">
                    <UserRound size={19} />
                  </span>

                  <span>
                    <strong>{user?.name || "Customer"}</strong>

                    <small>
                      {user?.email || "Welcome to ZAYLO"}
                    </small>

                    {userLocation && (
                      <small className="profile-saved-location">
                        <MapPin size={11} />
                        {displayLocation}
                      </small>
                    )}
                  </span>
                </div>

                <Link to="/home" onClick={closeMenus}>
                  <User size={17} />
                  {t("myAccount")}
                </Link>

                <Link to="/shop" onClick={closeMenus}>
                  <Package size={17} />
                  {t("myOrders")}
                </Link>

                <button
                  type="button"
                  onClick={handleWishlistClick}
                >
                  <Heart size={17} />
                  {t("wishlist")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    navigate("/cart");
                  }}
                >
                  <ShoppingCart size={17} />
                  {t("myCart")}
                </button>

                <Link to="/help-center" onClick={closeMenus}>
                  <Settings size={17} />
                  {t("settingsHelp")}
                </Link>

                <button
                  className="profile-logout"
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  {t("logout")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="navbar-links">
        {navLinks.map(([label, path]) => (
          <Link
            to={path}
            key={path}
            onClick={closeMenus}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
};

export default Navbar;
