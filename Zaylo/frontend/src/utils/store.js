
const API_BASE_URL = "http://127.0.0.1:8000/api";

const PRODUCT_STORAGE_KEY = "zaylo_products";
const USER_STORAGE_KEY = "zaylo_users";

// ==========================================
// AUTHENTICATION
// ==========================================

function getAccessToken() {
  return sessionStorage.getItem("zaylo_access_token");
}

// ==========================================
// COMMON API REQUEST
// ==========================================

async function apiRequest(endpoint, options = {}) {
  const token = getAccessToken();

  const headers = {
    ...(options.headers || {}),
  };

  // FormData ki Content-Type manually set cheyyakudadhu.
  // Browser automatic ga multipart boundary add chesthundhi.
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new Error(
      "Backend server connect avvaledhu. Django server running lo undho check cheyyi."
    );
  }

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        "Login session expired or invalid. Please login again."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "Permission denied. Admin account tho login avvali."
      );
    }

    const message =
      typeof data === "object"
        ? data.error ||
          data.detail ||
          Object.entries(data)
            .map(([key, value]) => {
              return `${key}: ${
                Array.isArray(value) ? value.join(", ") : value
              }`;
            })
            .join("\n")
        : data;

    throw new Error(message || "Something went wrong.");
  }

  return data;
}

// ==========================================
// PRODUCT API
// ==========================================

// Get all published products
export async function fetchProducts() {
  return apiRequest("/products/");
}

// Get one product
export async function fetchProduct(productId) {
  return apiRequest(
    `/products/${encodeURIComponent(productId)}/`
  );
}

// Add product
export async function createProduct(formData) {
  if (!(formData instanceof FormData)) {
    throw new Error("Product data must be sent using FormData.");
  }

  return apiRequest("/products/", {
    method: "POST",
    body: formData,
  });
}

// Update product
export async function updateProduct(productId, formData) {
  if (!(formData instanceof FormData)) {
    throw new Error("Product data must be sent using FormData.");
  }

  return apiRequest(
    `/products/${encodeURIComponent(productId)}/`,
    {
      method: "PATCH",
      body: formData,
    }
  );
}

// Delete product
export async function deleteProduct(productId) {
  return apiRequest(
    `/products/${encodeURIComponent(productId)}/`,
    {
      method: "DELETE",
    }
  );
}

// ==========================================
// SPECIAL PRODUCT SECTIONS
// ==========================================

export async function fetchTrendingProducts() {
  return apiRequest("/products/trending/");
}

export async function fetchFlashDeals() {
  return apiRequest("/products/flash-deals/");
}

export async function fetchMostSharedDeals() {
  return apiRequest("/products/most-shared/");
}

export async function fetchTodayTopDeals() {
  return apiRequest("/products/today-top-deals/");
}

// ==========================================
// PRODUCT IMAGE API
// ==========================================

export async function fetchProductImages(productId) {
  return apiRequest(
    `/products/${encodeURIComponent(productId)}/images/`
  );
}

// ==========================================
// LEGACY LOCAL STORAGE HELPERS
// Temporary compatibility for existing components.
// We will remove localStorage product usage when
// StoreComponents.jsx is connected to the backend.
// ==========================================

function readArray(keys, searchWord) {
  try {
    if (typeof window === "undefined") return [];

    for (const key of keys) {
      const value = localStorage.getItem(key);

      if (value) {
        const parsed = JSON.parse(value);

        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    }

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);

      if (!key || !key.toLowerCase().includes(searchWord)) {
        continue;
      }

      try {
        const parsed = JSON.parse(localStorage.getItem(key));

        if (Array.isArray(parsed)) {
          return parsed;
        }
      } catch {
        // Ignore invalid storage values.
      }
    }

    return [];
  } catch (error) {
    console.error("Storage read error:", error);
    return [];
  }
}

export function readProducts() {
  return readArray(
    [PRODUCT_STORAGE_KEY, "products"],
    "product"
  );
}

export function readUsers() {
  return readArray(
    [USER_STORAGE_KEY, "users"],
    "user"
  );
}

export function writeProducts(products) {
  if (!Array.isArray(products)) {
    throw new Error("Products must be an array.");
  }

  localStorage.setItem(
    PRODUCT_STORAGE_KEY,
    JSON.stringify(products)
  );

  window.dispatchEvent(new Event("zaylo-products-updated"));
}

export function writeUsers(users) {
  if (!Array.isArray(users)) {
    throw new Error("Users must be an array.");
  }

  localStorage.setItem(
    USER_STORAGE_KEY,
    JSON.stringify(users)
  );
}
