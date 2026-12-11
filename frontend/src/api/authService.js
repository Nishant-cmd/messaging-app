import api from "./api";

/**
 * Authentication API calls
 * POST /users/register
 * POST /users/login
 */
export const authService = {
  register: (payload) => api.post("/users/register", payload),
  login: (payload) => api.post("/users/login", payload),
};