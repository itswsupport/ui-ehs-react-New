// Single source of truth for the backend base URL (see .env and next.config.mjs).
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "/ehs";
