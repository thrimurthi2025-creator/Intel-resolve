import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to add token to requests
api.interceptors.request.use(
  (config) => {
    try {
      const userData = localStorage.getItem("user");
      if (userData) {
        const user = JSON.parse(userData);
        if (user && user.token) {
          // Check for obviously malformed tokens
          if (typeof user.token === "string" && user.token.includes(".")) {
            config.headers.Authorization = `Bearer ${user.token}`;
          } else {
            console.warn(
              "Malformed or mock token detected in localStorage, skipping attachment:",
              user.token,
            );
          }
        }
      }
    } catch (err) {
      console.error("Error in API interceptor:", err);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
