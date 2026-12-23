import api from "./axiosConfig";

// ---------- Auth ----------
export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser = (data) => api.post("/auth/login", data);
export const logoutUser = () => api.post("/auth/logout");

// ---------- User / Profile ----------
export const getMyProfile = () => api.get("/users/me");
export const updateMyProfile = (data) => api.put("/users/me", data);
export const updateContactPrivacy = (data) => api.put("/users/me/contact-privacy", data);

// ---------- Properties ----------
export const addProperty = (data) => api.post("/properties", data);
export const updateProperty = (id, data) => api.put(`/properties/${id}`, data);
export const deleteProperty = (id) => api.delete(`/properties/${id}`);
export const setPropertyAvailability = (id, status) =>
  api.patch(`/properties/${id}/availability`, { status });
export const getAllProperties = () => api.get("/properties");
export const getPropertyById = (id) => api.get(`/properties/${id}`);
export const searchProperties = (params) => api.get("/properties/search", { params });
export const getMyProperties = () => api.get("/properties/my-properties");

// ---------- Land ----------
export const addLand = (data) => api.post("/land", data);
export const getAllLand = () => api.get("/land");
export const searchLand = (params) => api.get("/land/search", { params });

// ---------- Favorites ----------
export const addFavorite = (propertyId) => api.post(`/favorites/${propertyId}`);
export const removeFavorite = (propertyId) => api.delete(`/favorites/${propertyId}`);
export const getMyFavorites = () => api.get("/favorites");

// ---------- Enquiries ----------
export const sendEnquiry = (data) => api.post("/enquiries", data);
export const getSellerEnquiries = () => api.get("/enquiries/seller");
export const getBuyerEnquiries = () => api.get("/enquiries/buyer");
export const updateEnquiryStatus = (id, status) => api.patch(`/enquiries/${id}/status`, { status });

// ---------- Admin ----------
export const getAllUsers = () => api.get("/admin/users");
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const getAdminProperties = () => api.get("/admin/properties");
export const getAdminLand = () => api.get("/admin/land");
export const approveProperty = (id) => api.patch(`/admin/properties/${id}/approve`);
export const rejectProperty = (id) => api.patch(`/admin/properties/${id}/reject`);
export const adminDeleteProperty = (id) => api.delete(`/admin/properties/${id}`);
export const getReports = () => api.get("/admin/reports");
