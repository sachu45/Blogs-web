import { api } from "./http.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value !== undefined)
  );
  return query.toString() ? `?${query}` : "";
};

export const blogApi = {
  list: (params) => api.get(`/posts${queryString(params)}`),
  get: (slug) => api.get(`/posts/${slug}`),
  create: (payload) => api.post("/posts", payload),
  update: (id, payload) => api.patch(`/posts/${id}`, payload),
  delete: (id) => api.delete(`/posts/${id}`),
  comment: (slug, payload) => api.post(`/posts/${slug}/comments`, payload),
  deleteComment: (slug, commentId) => api.delete(`/posts/${slug}/comments/${commentId}`),
};