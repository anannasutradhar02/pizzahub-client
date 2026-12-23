import { clearAuthSession, getAuthToken } from "./auth";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function buildUrl(endpoint) {
  if (!endpoint) return BASE_URL;
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
    return endpoint;
  }
  const cleanPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${BASE_URL}${cleanPath}`;
}

async function parseResponseBody(response) {
  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text().catch(() => "");
  if (!rawText) return null;

  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(rawText);
    } catch {
      return { message: rawText };
    }
  }

  try {
    return JSON.parse(rawText);
  } catch {
    return { message: rawText };
  }
}

export async function apiFetch(endpoint, options = {}) {
  const {
    clearOnUnauthorized = false,
    headers: customHeaders,
    credentials,
    cache,
    ...restOptions
  } = options;

  const isFormData =
    typeof FormData !== "undefined" && restOptions.body instanceof FormData;

  const token = getAuthToken();
  const normalizedCustomHeaders = customHeaders || {};
  const hasAuthHeader = Object.keys(normalizedCustomHeaders).some(
    (key) => key.toLowerCase() === "authorization"
  );

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token && !hasAuthHeader ? { Authorization: `Bearer ${token}` } : {}),
    ...normalizedCustomHeaders,
  };

  let response;
  try {
    response = await fetch(buildUrl(endpoint), {
      ...restOptions,
      headers,
      credentials: credentials || "include",
      cache: cache || "no-store",
    });
  } catch (networkErr) {
    const err = new Error(
      networkErr?.message || "Network error. Could not reach the server."
    );
    err.status = 0;
    throw err;
  }

  const data = await parseResponseBody(response);

  if (
    response.status === 401 &&
    clearOnUnauthorized === true &&
    typeof window !== "undefined"
  ) {
    clearAuthSession();
    window.dispatchEvent(new Event("pizzahub-auth-updated"));
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}