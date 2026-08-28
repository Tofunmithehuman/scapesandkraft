import axios from "axios";

// Set VITE_API_URL in a .env file at the project root, e.g.
// VITE_API_URL=http://localhost:5000/api
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const axiosClient = axios.create({ baseURL });

// Attach the admin JWT (if present) to every request automatically.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("sk_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If a token has expired/is invalid, clear it so the admin UI drops back
// to the login screen instead of showing confusing failed requests.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("sk_admin_token");
    }
    return Promise.reject(error);
  },
);

export default axiosClient;
