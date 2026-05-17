import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Response interceptor — normalise errors
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const msg =
      error?.response?.data?.detail ||
      error?.message ||
      "An unexpected error occurred";
    return Promise.reject(new Error(msg));
  }
);

export const checkHealth        = ()                      => api.get("/");
export const logItem            = (item_name, location, note = "", log_type = "manual") =>
  api.post("/log_item", { item_name, location, note, log_type });
export const searchItem         = (item_name)             => api.get(`/search_item/${encodeURIComponent(item_name)}`);
export const updateItem         = (item_name, location, note) =>
  api.put(`/update_item/${encodeURIComponent(item_name)}`, { location, note });
export const deleteItem         = (item_name)             => api.delete(`/delete_item/${encodeURIComponent(item_name)}`);
export const getAllItems         = ()                      => api.get("/all_items");
export const getItemHistory     = (item_name)             => api.get(`/item_history/${encodeURIComponent(item_name)}`);
export const getStats           = ()                      => api.get("/stats");
export const uploadImage        = (formData)              =>
  api.post("/upload_image", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const detectItem         = (formData)              =>
  api.post("/detect", formData, { headers: { "Content-Type": "multipart/form-data" } });

export { BASE_URL };
export default api;
