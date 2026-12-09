const DEFAULT_API_ORIGIN = "https://ecommerce-version1-8.onrender.com";

export const API_ORIGIN = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_ORIGIN
).replace(/\/+$/, "");

export const API_BASE_URL = `${API_ORIGIN}/api`;

/**
 * Returns a clear message when fetch fails due to network, cold start, or CORS blocking.
 */
export function getNetworkErrorMessage(
  err,
  fallback = "Unable to connect to the server. Please try again."
) {
  if (
    err instanceof TypeError &&
    err.message.toLowerCase().includes("fetch")
  ) {
    return "Cannot reach the backend server (network/CORS error or server waking up). Please try again in a few seconds.";
  }

  return err?.message || fallback;
}
