const rawEnvUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

const isBrowser = typeof window !== "undefined";
const isLocalBrowser =
  isBrowser &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "::1");

const isEnvLocalhost =
  !rawEnvUrl ||
  rawEnvUrl.includes("localhost") ||
  rawEnvUrl.includes("127.0.0.1");

// Always use relative "/api" on live/production domains unless VITE_API_URL is explicitly non-local
export const API_URI = isLocalBrowser
  ? `${rawEnvUrl || "http://localhost:5100"}/api`
  : isEnvLocalhost
    ? "/api"
    : `${rawEnvUrl}/api`;


