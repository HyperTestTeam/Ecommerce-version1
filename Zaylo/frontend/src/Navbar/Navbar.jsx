import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";

import {
  House,
  LayoutGrid,
  Tag,
  ChevronDown,
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  User,
  Package,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  CheckCheck,
  MapPin,
  LocateFixed,
  Loader2,
  Check,
  Pencil,
  Mail,
  Phone,
  Save,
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
const PROFILE_STORAGE_KEY = "zaylo_user_profile";

function Navbar({
  user,
  search = "",
  setSearch,
  wishlist = [],
  cartCount = 0,
  onLogout,
  onLocationChange,
  onProfileUpdate,
  notifications = [],
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [myAccountOpen, setMyAccountOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [readNotifications, setReadNotifications] = useState([]);

  // Profile state synced with props + localStorage
  const [profileData, setProfileData] = useState(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        return { ...user, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return {
      name: user?.name || "Customer",
      email: user?.email || "Welcome to ZAYLO",
      phone: user?.phone || "",
    };
  });

  const [editForm, setEditForm] = useState({
    name: profileData.name || "",
    email: profileData.email || "",
    phone: profileData.phone || "",
    city: "",
    pincode: "",
    fullAddress: "",
  });

  // Location states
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

  useEffect(() => {
    if (user?.location) {
      setUserLocation(user.location);
    }
  }, [user?.location]);

  useEffect(() => {
    if (user) {
      setProfileData((prev) => ({
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone !== undefined ? user.phone : prev.phone,
      }));
    }
  }, [user]);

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
      const updatedProfile = { ...profileData, location: newLoc };
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updatedProfile));
    } catch (err) {
      console.error("Failed to cache location:", err);
    }
    onLocationChange?.(newLoc);
  };

  const handleUseLiveLocation = (closeDropdown = true) => {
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

          if (isEditingProfile) {
            setEditForm((prev) => ({
              ...prev,
              city: liveLoc.city,
              pincode: liveLoc.pincode,
              fullAddress: liveLoc.fullAddress,
            }));
          }

          if (closeDropdown) {
            setLocationOpen(false);
          }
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

  const openMyAccountModal = () => {
    closeMenus();
    setIsEditingProfile(false);
    setMyAccountOpen(true);
  };

  const startEditingProfile = () => {
    setEditForm({
      name: profileData.name || "",
      email: profileData.email || "",
      phone: profileData.phone || "",
      city: userLocation?.city || "",
      pincode: userLocation?.pincode || "",
      fullAddress: userLocation?.fullAddress || "",
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();

    const updatedProfile = {
      name: editForm.name.trim() || "Customer",
      email: editForm.email.trim() || "Welcome to ZAYLO",
      phone: editForm.phone.trim(),
    };

    let updatedLoc = userLocation;
    if (editForm.city.trim() || editForm.fullAddress.trim()) {
      updatedLoc = {
        ...(userLocation || {}),
        city: editForm.city.trim() || userLocation?.city || "Saved Location",
        pincode: editForm.pincode.trim(),
        fullAddress:
          editForm.fullAddress.trim() ||
          `${editForm.city.trim()} ${editForm.pincode.trim()}`.trim(),
        isLive:
          editForm.city.trim() === userLocation?.city &&
          editForm.pincode.trim() === userLocation?.pincode
            ? Boolean(userLocation?.isLive)
            : false,
        updatedAt: new Date().toISOString(),
      };
      saveLocationToProfile(updatedLoc);
    }

    setProfileData(updatedProfile);
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({ ...updatedProfile, location: updatedLoc })
      );
    } catch (err) {
      console.error("Failed to save profile:", err);
    }

    onProfileUpdate?.({ ...updatedProfile, location: updatedLoc });
    setIsEditingProfile(false);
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
    setMyAccountOpen(false);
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

  const firstName = (profileData?.name || "Customer").trim().split(" ")[0];
  const displayLocation = userLocation
    ? `${userLocation.area ? `${userLocation.area}, ` : ""}${userLocation.city}${
        userLocation.pincode ? ` ${userLocation.pincode}` : ""
      }`
    : "Select location";

  return (
    <>
      <header className="dashboard-header customer-navbar">
        {/* BRAND + AMAZON-STYLE LOCATION */}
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

          {/* LOCATION TRIGGER */}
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
                <small>Deliver to {firstName}</small>
                <strong>{displayLocation}</strong>
              </span>
            </button>

            {locationOpen && (
              <div className="navbar-location-dropdown">
                <div className="location-dropdown-header">
                  <h3>Choose your location</h3>
                  <p>Delivery options and speeds may vary by location</p>
                </div>

                {userLocation && (
                  <div className="current-saved-location">
                    <Check size={15} />
                    <span>
                      <strong>Saved:</strong>{" "}
                      {userLocation.area ? `${userLocation.area}, ` : ""}
                      {userLocation.city}
                      {userLocation.pincode ? ` - ${userLocation.pincode}` : ""}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  className="use-live-location-btn"
                  onClick={() => handleUseLiveLocation(true)}
                  disabled={locationLoading}
                >
                  {locationLoading ? (
                    <>
                      <Loader2 size={16} className="spin-icon" />
                      <span>Detecting live location...</span>
                    </>
                  ) : (
                    <>
                      <LocateFixed size={16} />
                      <span>Use Live Location</span>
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
                    placeholder="Or enter city / pincode"
                    value={manualLocation}
                    onChange={(e) => setManualLocation(e.target.value)}
                  />
                  <button type="submit">Apply</button>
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
          className={`customer-main-nav ${
            mobileMenuOpen ? "mobile-open" : ""
          }`}
        >
          <NavLink
            to="/home"
            className={({ isActive }) =>
              `customer-nav-link ${isActive ? "active" : ""}`
            }
            onClick={closeMenus}
          >
            <House size={17} />
            Home
          </NavLink>

          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `customer-nav-link ${isActive ? "active" : ""}`
            }
            onClick={closeMenus}
          >
            <LayoutGrid size={17} />
            Shop All
          </NavLink>

          <NavLink
            to="/flash-deals"
            className={({ isActive }) =>
              `customer-nav-link ${isActive ? "active" : ""}`
            }
            onClick={closeMenus}
          >
            <Tag size={17} />
            Deals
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
              Categories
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
                    {name}
                    <span className="category-chevron">›</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* ACTIONS */}
        <div className="customer-navbar-actions">
          {/* SEARCH */}
          <label className="customer-search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch?.(e.target.value)}
            />
          </label>

          {/* NOTIFICATIONS */}
          <div className="navbar-notification-wrap">
            <button
              className="navbar-icon-button notification-trigger"
              type="button"
              title="Notifications"
              aria-label="Notifications"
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
                    <h3>Notifications</h3>
                    <p>
                      {unreadCount > 0
                        ? `${unreadCount} unread notifications`
                        : "You're all caught up!"}
                    </p>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="mark-all-read"
                      onClick={markAllAsRead}
                      title="Mark all as read"
                    >
                      <CheckCheck size={16} />
                      <span>Mark all read</span>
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
                          className={`notification-item ${
                            isRead ? "read" : "unread"
                          }`}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <span className="notification-icon">
                            <Bell size={17} />
                          </span>

                          <span className="notification-content">
                            <strong>{notification.title}</strong>
                            <span>{notification.message}</span>
                            {notification.time && (
                              <small>{notification.time}</small>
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
                      <span className="empty-bell">
                        <Bell size={28} />
                      </span>
                      <strong>No notifications yet</strong>
                      <p>We'll notify you when something new happens.</p>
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
            title="Wishlist"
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
            title="Cart"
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

              <span className="customer-profile-name">Hi, {firstName}</span>

              <ChevronDown size={15} />
            </button>

            {profileOpen && (
              <div className="customer-profile-dropdown">
                <div className="profile-dropdown-heading">
                  <span className="customer-avatar">
                    <UserRound size={19} />
                  </span>

                  <span>
                    <strong>{profileData?.name || "Customer"}</strong>
                    <small>{profileData?.email || "Welcome to ZAYLO"}</small>
                    {userLocation && (
                      <small className="profile-saved-location">
                        <MapPin size={11} /> {displayLocation}
                      </small>
                    )}
                  </span>
                </div>

                <button type="button" onClick={openMyAccountModal}>
                  <User size={17} />
                  My Account
                </button>

                <Link to="/shop" onClick={closeMenus}>
                  <Package size={17} />
                  My Orders
                </Link>

                <button type="button" onClick={handleWishlistClick}>
                  <Heart size={17} />
                  Wishlist
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    navigate("/cart");
                  }}
                >
                  <ShoppingCart size={17} />
                  My Cart
                </button>

                <Link to="/help-center" onClick={closeMenus}>
                  <Settings size={17} />
                  Settings & Help
                </Link>

                <button
                  className="profile-logout"
                  type="button"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* MY ACCOUNT MODAL (OPENED FROM NAVBAR) */}
      {myAccountOpen && (
        <div
          className="zaylo-account-modal-overlay"
          onClick={() => setMyAccountOpen(false)}
        >
          <div
            className="zaylo-account-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="account-modal-header">
              <div className="account-modal-title-group">
                <span className="account-modal-avatar">
                  <UserRound size={24} />
                </span>
                <div>
                  <h3>My Account</h3>
                  <p>Profile details & saved delivery location</p>
                </div>
              </div>

              <div className="account-modal-actions">
                {!isEditingProfile && (
                  <button
                    type="button"
                    className="account-edit-pencil-btn"
                    onClick={startEditingProfile}
                    title="Edit Profile"
                  >
                    <Pencil size={15} />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  className="account-close-btn"
                  onClick={() => setMyAccountOpen(false)}
                  aria-label="Close My Account"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {!isEditingProfile ? (
              <div className="account-modal-body">
                <div className="account-detail-row">
                  <User size={16} />
                  <div>
                    <small>Full Name</small>
                    <strong>{profileData.name || "Customer"}</strong>
                  </div>
                </div>

                <div className="account-detail-row">
                  <Mail size={16} />
                  <div>
                    <small>Email Address</small>
                    <strong>{profileData.email || "Not provided"}</strong>
                  </div>
                </div>

                <div className="account-detail-row">
                  <Phone size={16} />
                  <div>
                    <small>Phone Number</small>
                    <strong>{profileData.phone || "Not provided"}</strong>
                  </div>
                </div>

                <div className="account-location-card">
                  <div className="account-location-card-top">
                    <span className="account-location-label">
                      <MapPin size={16} />
                      <strong>Saved Location</strong>
                    </span>
                    {userLocation && (
                      <span
                        className={`location-mode-badge ${
                          userLocation.isLive ? "live" : "manual"
                        }`}
                      >
                        {userLocation.isLive ? "Live GPS" : "Manual"}
                      </span>
                    )}
                  </div>

                  {userLocation ? (
                    <div className="account-location-details">
                      <p className="account-city-line">
                        {userLocation.area ? `${userLocation.area}, ` : ""}
                        {userLocation.city}
                        {userLocation.state ? `, ${userLocation.state}` : ""}
                        {userLocation.pincode ? ` - ${userLocation.pincode}` : ""}
                      </p>
                      <small>{userLocation.fullAddress}</small>
                    </div>
                  ) : (
                    <p className="account-no-location">
                      No location saved yet.
                    </p>
                  )}

                  <button
                    type="button"
                    className="account-refresh-live-btn"
                    onClick={() => handleUseLiveLocation(false)}
                    disabled={locationLoading}
                  >
                    {locationLoading ? (
                      <>
                        <Loader2 size={15} className="spin-icon" />
                        <span>Grabbing live location...</span>
                      </>
                    ) : (
                      <>
                        <LocateFixed size={15} />
                        <span>Update with Live Location</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <form className="account-edit-form" onSubmit={handleSaveProfile}>
                <label>
                  <span>Full Name</span>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  <span>Email Address</span>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) =>
                      setEditForm({ ...editForm, email: e.target.value })
                    }
                    required
                  />
                </label>

                <label>
                  <span>Phone Number</span>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                  />
                </label>

                <div className="edit-location-row">
                  <label>
                    <span>City</span>
                    <input
                      type="text"
                      value={editForm.city}
                      onChange={(e) =>
                        setEditForm({ ...editForm, city: e.target.value })
                      }
                      placeholder="e.g., Hyderabad"
                    />
                  </label>
                  <label>
                    <span>Pincode</span>
                    <input
                      type="text"
                      value={editForm.pincode}
                      onChange={(e) =>
                        setEditForm({ ...editForm, pincode: e.target.value })
                      }
                      placeholder="e.g., 500081"
                    />
                  </label>
                </div>

                <label>
                  <div className="edit-address-label-row">
                    <span>Full Address / Location</span>
                    <button
                      type="button"
                      className="inline-live-grab-btn"
                      onClick={() => handleUseLiveLocation(false)}
                      disabled={locationLoading}
                    >
                      <LocateFixed size={13} />
                      <span>
                        {locationLoading ? "Detecting..." : "Use Live Location"}
                      </span>
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={editForm.fullAddress}
                    onChange={(e) =>
                      setEditForm({ ...editForm, fullAddress: e.target.value })
                    }
                    placeholder="Street, area, city..."
                  />
                </label>

                <div className="account-edit-footer">
                  <button
                    type="button"
                    className="account-cancel-btn"
                    onClick={() => setIsEditingProfile(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="account-save-btn">
                    <Save size={15} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;