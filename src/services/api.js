import axios from "axios";
import { getStoredToken, clearStoredToken } from "../context/AuthContext";
import { auth } from "../firebase";

// Single Axios instance for all API requests.
// Uses VITE_API_URL if defined (set in .env locally and in Vercel env vars),
// otherwise falls back to the local dev server.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: automatically attach the Firebase ID token to every
// request. Instead of reusing a stale stored token, we obtain the CURRENT
// Firebase ID token via auth.currentUser.getIdToken(). Firebase auto-refreshes
// an expired token on this call, so protected APIs never receive a stale token.
// We fall back to the stored token only during the brief auth boot-up window
// (immediately after a page refresh) before onAuthStateChanged resolves.
api.interceptors.request.use(
  async (config) => {
    let token = null;

    try {
      if (auth.currentUser) {
        // Normal getIdToken(): lets Firebase refresh an expired token automatically.
        token = await auth.currentUser.getIdToken();
      }
    } catch (error) {
      console.warn("Failed to get fresh token, falling back to stored token:", error);
    }

    if (!token) {
      token = getStoredToken();
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401/403 gracefully.
// If a token is invalid/expired, clear it so the user must log in again.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      clearStoredToken();
    }
    return Promise.reject(error);
  }
);

/**
 * GET /api/blogs
 * Fetches all published blogs (newest first).
 */
export const getBlogs = async () => {
  const { data } = await api.get("/blogs");
  return data;
};

/**
 * GET /api/blogs/:slug
 * Fetches a single published blog by its slug.
 */
export const getBlogBySlug = async (slug) => {
  const { data } = await api.get(`/blogs/${slug}`);
  return data;
};

/**
 * POST /api/blogs
 * Creates a new blog. (Admin only)
 */
export const createBlog = async (blogData) => {
  const { data } = await api.post("/blogs", blogData);
  return data;
};

/**
 * PUT /api/blogs/:id
 * Updates an existing blog by its MongoDB _id. (Admin only)
 */
export const updateBlog = async (id, blogData) => {
  const { data } = await api.put(`/blogs/${id}`, blogData);
  return data;
};

/**
 * DELETE /api/blogs/:id
 * Deletes a blog by its MongoDB _id. (Admin only)
 */
export const deleteBlog = async (id) => {
  const { data } = await api.delete(`/blogs/${id}`);
  return data;
};

export default api;
