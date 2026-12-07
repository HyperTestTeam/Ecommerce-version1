
import React, { useState } from "react";
import {
  ArrowRight,
  Search,
  ShoppingBag,
  Heart,
  UserRound,
  Sparkles,
  Package,
  Bell,
  Headphones,
  LayoutDashboard,
  Boxes,
  Tags,
  LogOut,
  CheckCircle2,
  ChevronRight,
  ShoppingCart,
  Gift,
  Tag,
  MapPin,
  Crosshair,
  ChevronDown,
  X,
} from "lucide-react";

import {
  EditableProfile,
  CustomerProducts,
  EmptyState,
} from "../components/StoreComponents.jsx";

function UserDashboard({ user, onLogout, onExploreHome }) {
  const [active, setActive] = useState("Overview");
  const [profileOpen, setProfileOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const [location, setLocation] = useState(user?.location || "");
  const [locationInput, setLocationInput] = useState(
    user?.location || ""
  );

  const [locationMessage, setLocationMessage] = useState("");
  const [locating, setLocating] = useState(false);

  const displayName =
    typeof user?.name === "string" && user.name.trim()
      ? user.name
      : "Customer";

  const goTo = (page) => {
    setActive(page);
    setProfileOpen(false);
    setCategoryOpen(false);
  };

  const exploreHome = () => {
    if (onExploreHome) {
      onExploreHome();
    }
  };

  const saveLocation = () => {
    const value = locationInput.trim();

    if (!value) {
      setLocationMessage("Please enter a location first.");
      return;
    }

    const updated = {
      ...user,
      location: value,
    };

    const savedUsers = JSON.parse(
      localStorage.getItem("zaylo_users") || "[]"
    );

    localStorage.setItem(
      "zaylo_users",
      JSON.stringify(
        savedUsers.map((item) =>
          item.email === user?.email
            ? { ...item, location: value }
            : item
        )
      )
    );

    sessionStorage.setItem(
      "zaylo_session",
      JSON.stringify(updated)
    );

    setLocation(value);
    setLocationMessage("Location saved to your profile.");

    window.dispatchEvent(
      new Event("zaylo-profile-updated")
    );
  };

  const getLiveLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage(
        "Live location is not supported by this browser."
      );
      return;
    }

    setLocating(true);
    setLocationMessage("Getting your current location...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
              latitude
            )}&longitude=${encodeURIComponent(
              longitude
            )}&localityLanguage=en`
          );

          if (!response.ok) {
            throw new Error("Location lookup failed");
          }

          const place = await response.json();

          const parts = [
            place.locality,
            place.city,
            place.principalSubdivision,
            place.countryName,
          ]
            .filter(Boolean)
            .filter(
              (part, index, list) =>
                list.findIndex(
                  (item) =>
                    item.toLowerCase() === part.toLowerCase()
                ) === index
            );

          const value = parts.join(", ");

          if (!value) {
            throw new Error("City name was not returned");
          }

          const updated = {
            ...user,
            location: value,
          };

          const savedUsers = JSON.parse(
            localStorage.getItem("zaylo_users") || "[]"
          );

          localStorage.setItem(
            "zaylo_users",
            JSON.stringify(
              savedUsers.map((item) =>
                item.email === user?.email
                  ? { ...item, location: value }
                  : item
              )
            )
          );

          sessionStorage.setItem(
            "zaylo_session",
            JSON.stringify(updated)
          );

          setLocation(value);
          setLocationInput(value);

          setLocationMessage(
            "Your city and state have been saved to your profile."
          );

          window.dispatchEvent(
            new Event("zaylo-profile-updated")
          );
        } catch (error) {
          setLocationMessage(
            "Could not identify your city. Please enter it manually."
          );
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocationMessage(
          error.code === 1
            ? "Location permission was denied. You can enter your location manually."
            : "Unable to get your live location. Please try again."
        );

        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      }
    );
  };

  const content = {
    Overview: (
      <>
        <div className="dash-welcome">
          <div>
            <span className="eyebrow">YOUR PERSONAL SPACE</span>

            <h1>
              Hello, {displayName.split(" ")[0]} <span>✦</span>
            </h1>

            <p>Ready to find something lovely today?</p>
          </div>

          <div className="welcome-orb">Z</div>
        </div>

        <div className="quick-grid">
          <div className="quick-card">
            <span><Package /></span>
            <b>My Orders</b>
            <small>Keep track of your purchases</small>
            <button onClick={() => goTo("My Orders")}>
              View orders <ArrowRight size={14} />
            </button>
          </div>

          <div className="quick-card">
            <span><Heart /></span>
            <b>Wishlist</b>
            <small>Your saved favourites live here</small>
            <button onClick={() => goTo("Wishlist")}>
              View wishlist <ArrowRight size={14} />
            </button>
          </div>

          <div className="quick-card">
            <span><Gift /></span>
            <b>Deals & Offers</b>
            <small>Little treats for your next order</small>
            <button onClick={() => goTo("Deals & Offers")}>
              Explore offers <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="promo-grid">
          <article className="promo-card promo-offer">
            <span className="promo-icon"><Gift size={22} /></span>
            <small>LIMITED-TIME TREATS</small>
            <h3>Today's Offers</h3>
            <p>Discover special picks and delightful deals.</p>
            <button onClick={() => goTo("Deals & Offers")}>
              View offers <ArrowRight size={14} />
            </button>
            <b className="promo-watermark">%</b>
          </article>

          <article className="promo-card promo-discount">
            <span className="promo-icon"><Tag size={22} /></span>
            <small>EXTRA VALUE, EVERY DAY</small>
            <h3>Discount Edit</h3>
            <p>Find something lovely at a little less.</p>
            <button onClick={() => goTo("Deals & Offers")}>
              Explore discounts <ArrowRight size={14} />
            </button>
            <b className="promo-watermark">✦</b>
          </article>

          <article className="promo-card promo-new">
            <span className="promo-icon"><Sparkles size={22} /></span>
            <small>FRESHLY ARRIVED</small>
            <h3>New Products</h3>
            <p>Meet the newest additions to ZAYLO.</p>
            <button onClick={exploreHome}>
              Explore new arrivals <ArrowRight size={14} />
            </button>
            <b className="promo-watermark">Z</b>
          </article>
        </div>

        <div className="dashboard-banner">
          <div>
            <span className="eyebrow">THE LATEST EDIT</span>
            <h2>
              Something new
              <br />
              is waiting for you.
            </h2>
            <p>Take a look at what just arrived.</p>
            <button className="primary-btn" onClick={exploreHome}>
              Explore new arrivals <ArrowRight size={15} />
            </button>
          </div>

          <div className="banner-spark">✳</div>
        </div>
      </>
    ),

    Categories: (
      <section className="customer-categories-page">
        <div className="customer-categories-intro">
          <span className="eyebrow">SHOP YOUR WAY</span>
          <h1>Explore Categories</h1>
          <p>Find your next favourite from our collections.</p>
        </div>

        <div className="customer-category-grid customer-category-grid-page">
          <button
            className="customer-category-card"
            onClick={() => {
              setSearchText("Fashion");
              goTo("Products");
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85"
              alt="Fashion collection"
            />
            <span>Fashion</span>
            <small>Clothing & styles</small>
          </button>

          <button
            className="customer-category-card"
            onClick={() => {
              setSearchText("Footwear");
              goTo("Products");
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85"
              alt="Footwear collection"
            />
            <span>Footwear</span>
            <small>Shoes & sneakers</small>
          </button>

          <button
            className="customer-category-card"
            onClick={() => {
              setSearchText("Electronics");
              goTo("Products");
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=85"
              alt="Electronics collection"
            />
            <span>Electronics</span>
            <small>Gadgets & devices</small>
          </button>
        </div>
      </section>
    ),

    Wishlist: (
      <EmptyState
        icon={Heart}
        title="Your wishlist is waiting"
        detail="Save the things you love and find them here."
      />
    ),

    "My Orders": (
      <EmptyState
        icon={Package}
        title="No orders just yet"
        detail="When you place an order, its updates will appear here."
      />
    ),

    Notifications: (
      <EmptyState
        icon={Bell}
        title="You're all caught up"
        detail="New updates and order alerts will appear here."
      />
    ),

    "My Cart": (
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        detail="Find something you love and add it to your bag."
      />
    ),

    Location: (
      <section className="profile-panel location-panel">
        <div className="profile-title-row">
          <div>
            <span className="eyebrow">DELIVERY PREFERENCES</span>
            <h2>Your location</h2>
          </div>
          <MapPin size={25} />
        </div>

        <p className="location-description">
          Add your delivery location or use your device's current
          location. Your saved location will also appear in your profile.
        </p>

        <label
          className="location-label"
          htmlFor="zaylo-location-input"
        >
          Enter location
        </label>

        <div className="location-input-row">
          <MapPin size={18} />
          <input
            id="zaylo-location-input"
            value={locationInput}
            onChange={(e) => setLocationInput(e.target.value)}
            placeholder="Enter area, street, city, PIN code"
            maxLength={180}
          />
        </div>

        <div className="location-actions">
          <button
            className="auth-submit location-save"
            onClick={saveLocation}
          >
            Save location <ArrowRight size={15} />
          </button>

          <button
            className="live-location-btn"
            disabled={locating}
            onClick={getLiveLocation}
          >
            <Crosshair size={16} />
            {locating
              ? "Finding your city..."
              : "Select your live location"}
          </button>
        </div>

        {locationMessage && (
          <p className="location-message" role="status">
            {locationMessage}
          </p>
        )}

        <div className="saved-location">
          <small>Saved location</small>
          <b>{location || "No location saved yet"}</b>
        </div>
      </section>
    ),

    Profile: (
      <EditableProfile
        key={location}
        user={{ ...user, location }}
      />
    ),

    Products: (
      <CustomerProducts searchText={searchText} />
    ),

    "Help Center": (
      <EmptyState
        icon={Headphones}
        title="How can we help?"
        detail="Our support team is here for your shopping questions."
      />
    ),

    "Deals & Offers": (
      <EmptyState
        icon={Gift}
        title="Good things are coming"
        detail="Your personalised deals and offers will show up here."
      />
    ),

    "New Arrivals": (
      <EmptyState
        icon={Sparkles}
        title="Fresh finds are on the way"
        detail="Explore the latest additions to the ZAYLO store."
      />
    ),
  };

  return (
    <div className="dashboard-shell zaylo-customer-shell">

      {/* HEADER */}
      <header className="customer-store-header">
        <div className="customer-header-main">

          <button
            className="customer-brand"
            onClick={() => goTo("Overview")}
            aria-label="ZAYLO home"
          >
            <span className="customer-brand-mark">Z</span>
            <span>ZAYLO</span>
          </button>

          <button
            className="customer-location-link"
            onClick={() => goTo("Location")}
          >
            <MapPin size={19} />
            <span>
              <small>Deliver to</small>
              <b>
                {location
                  ? location.split(",")[0]
                  : "Update Location"}
              </b>
            </span>
          </button>

          <form
            className="customer-search"
            onSubmit={(e) => {
              e.preventDefault();
              goTo("Products");
            }}
          >
            <Search size={19} />

            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products, brands..."
              aria-label="Search products"
            />

            <button type="submit" aria-label="Search">
              <ArrowRight size={19} />
            </button>
          </form>

          <button
            className="customer-icon-action"
            onClick={() => goTo("Wishlist")}
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart size={22} />
          </button>

          <button
            className="customer-icon-action"
            onClick={() => goTo("Notifications")}
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={21} />
          </button>

          <button
            className="customer-cart-icon"
            onClick={() => goTo("My Cart")}
            aria-label="Shopping cart"
            title="Cart"
          >
            <ShoppingCart size={25} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav
          className="customer-top-nav"
          aria-label="User dashboard navigation"
        >
          <button
            className={
              active === "Overview"
                ? "customer-nav-link active"
                : "customer-nav-link"
            }
            onClick={() => goTo("Overview")}
          >
            <LayoutDashboard size={16} />
            Home
          </button>

          <button
            className={
              active === "Products"
                ? "customer-nav-link active"
                : "customer-nav-link"
            }
            onClick={() => goTo("Products")}
          >
            <ShoppingBag size={16} />
            Shop All
          </button>

          <div className="customer-nav-dropdown customer-category-dropdown">
            <button
              className={
                categoryOpen
                  ? "customer-nav-link active"
                  : "customer-nav-link"
              }
              onClick={() => {
                setCategoryOpen((value) => !value);
                setProfileOpen(false);
              }}
              aria-expanded={categoryOpen}
            >
              <Tags size={16} />
              Categories
              <ChevronDown size={13} />
            </button>

            {categoryOpen && (
              <div className="customer-category-mega">
                <div className="customer-category-heading">
                  <span>EXPLORE BY CATEGORY</span>
                  <button onClick={() => goTo("Categories")}>
                    View all <ArrowRight size={13} />
                  </button>
                </div>

                <div className="customer-category-grid">
                  <button
                    className="customer-category-card"
                    onClick={() => {
                      setSearchText("Fashion");
                      goTo("Products");
                    }}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=420&q=80"
                      alt="Fashion collection"
                    />
                    <span>Fashion</span>
                    <small>Clothing & styles</small>
                  </button>

                  <button
                    className="customer-category-card"
                    onClick={() => {
                      setSearchText("Footwear");
                      goTo("Products");
                    }}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=420&q=80"
                      alt="Footwear collection"
                    />
                    <span>Footwear</span>
                    <small>Shoes & sneakers</small>
                  </button>

                  <button
                    className="customer-category-card"
                    onClick={() => {
                      setSearchText("Electronics");
                      goTo("Products");
                    }}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=420&q=80"
                      alt="Electronics collection"
                    />
                    <span>Electronics</span>
                    <small>Gadgets & devices</small>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            className={
              active === "New Arrivals"
                ? "customer-nav-link active"
                : "customer-nav-link"
            }
            onClick={() => goTo("New Arrivals")}
          >
            <Sparkles size={16} />
            New Arrivals
          </button>

          <button
            className={
              active === "Deals & Offers"
                ? "customer-nav-link active"
                : "customer-nav-link"
            }
            onClick={() => goTo("Deals & Offers")}
          >
            <Tag size={16} />
            Deals & Offers
          </button>

          <button
            className={
              active === "My Orders"
                ? "customer-nav-link active"
                : "customer-nav-link"
            }
            onClick={() => goTo("My Orders")}
          >
            <Package size={16} />
            My Orders
          </button>

          <button
            className={
              active === "Help Center"
                ? "customer-nav-link active"
                : "customer-nav-link"
            }
            onClick={() => goTo("Help Center")}
          >
            <Headphones size={16} />
            Help Center
          </button>

          <div className="customer-nav-dropdown customer-profile-menu">
            <button
              className={
                active === "Profile"
                  ? "customer-nav-link active"
                  : "customer-nav-link"
              }
              onClick={() => {
                setProfileOpen((value) => !value);
                setCategoryOpen(false);
              }}
              aria-expanded={profileOpen}
            >
              <UserRound size={16} />
              Profile
              <ChevronDown size={13} />
            </button>

            {profileOpen && (
              <div className="customer-dropdown-menu">
                <button onClick={() => goTo("Profile")}>
                  My profile
                </button>

                <button onClick={() => goTo("Location")}>
                  Delivery location
                </button>
              </div>
            )}
          </div>

          <button
            className="customer-nav-link customer-logout-link"
            onClick={onLogout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="dash-main customer-dashboard-main">
        <div className="dash-breadcrumb">
          My account
          <ChevronRight size={13} />
          {active}
        </div>

        {content[active] || content.Overview}
      </main>
    </div>
  );
}

export default UserDashboard;
