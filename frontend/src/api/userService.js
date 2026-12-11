import api from "./api";

/**
 * User API calls
 * GET /users/me
 * GET /users/search?q=
 * GET /users/listUser
 * GET /users/:userId
 * PATCH /users/username
 * PATCH /users/profile
 * PATCH /users/password
 * DELETE /users/me
 */
export const userService = {
  getMe: () => api.get("/users/me"),
  searchUsers: (q) => api.get("/users/search", { params: { q } }),
  listUsers: () => api.get("/users/listUser"),
  getUserById: (userId) => api.get(`/users/${userId}`),
  updateUsername: (username) => api.patch("/users/username", { username }),
  updateProfile: (data) => api.patch("/users/profile", data),
  updatePassword: (data) => api.patch("/users/password", data),
  deleteAccount: () => api.delete("/users/me"),
};