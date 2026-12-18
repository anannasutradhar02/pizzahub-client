const TOKEN_KEY = "pizzahub_token";
const USER_KEY = "pizzahub_user";
const LOGGED_OUT_KEY = "pizzahub_logged_out";

function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("pizzahub-auth-updated"));
  }
}

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  return (
    window.localStorage.getItem(TOKEN_KEY) ||
    window.sessionStorage.getItem(TOKEN_KEY) ||
    null
  );
}

export function getAuthUser() {
  if (typeof window === "undefined") return null;
  const raw =
    window.localStorage.getItem(USER_KEY) ||
    window.sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    window.localStorage.removeItem(USER_KEY);
    window.sessionStorage.removeItem(USER_KEY);
    return null;
  }
}

export function setAuthSession({ token, user } = {}, remember = true) {
  if (typeof window === "undefined") return;
  const storage = remember ? window.localStorage : window.sessionStorage;
  const otherStorage = remember ? window.sessionStorage : window.localStorage;

  otherStorage.removeItem(TOKEN_KEY);
  otherStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(LOGGED_OUT_KEY);

  if (token) {
    storage.setItem(TOKEN_KEY, token);
  } else {
    storage.removeItem(TOKEN_KEY);
  }

  if (user && typeof user === "object") {
    storage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    storage.removeItem(USER_KEY);
  }

  notifyAuthChange();
}

export function updateAuthUser(partialUser) {
  if (typeof window === "undefined") return null;
  const current = getAuthUser() || {};
  const next = { ...current, ...partialUser };
  const hasLocalUser = Boolean(window.localStorage.getItem(USER_KEY));
  const targetStorage = hasLocalUser
    ? window.localStorage
    : window.sessionStorage;
  targetStorage.setItem(USER_KEY, JSON.stringify(next));
  window.sessionStorage.removeItem(LOGGED_OUT_KEY);
  notifyAuthChange();
  return next;
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
  window.sessionStorage.setItem(LOGGED_OUT_KEY, "1");
  notifyAuthChange();
}

export function getRoleDashboardPath(role) {
  const normalized = String(role || "customer").toLowerCase();
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}