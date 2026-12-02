import axios from "axios";

// The browser calls the API through this site's /api rewrite (see next.config.ts),
// so the login cookie belongs to the frontend's domain and server rendering can
// read it. The server calls the API directly.
const api = axios.create({
  baseURL: typeof window === "undefined" ? process.env.NEXT_PUBLIC_API_URL : "/api",
  withCredentials: true,
});

export default api;
