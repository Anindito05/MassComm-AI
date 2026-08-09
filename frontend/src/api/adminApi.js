import axios from "axios";
import { auth } from "../firebase";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;

  if (user) {
    const token = await user.getIdToken();

    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getCampaignStats = () => api.get("/admin/campaigns/stats");

export const getCampaigns = () => api.get("/admin/campaigns");

export const getCampaignDetails = (id) => api.get(`/admin/campaigns/${id}`);

export const getCampaignDispatches = (id, params) =>
  api.get(`/admin/campaigns/${id}/dispatches`, {
    params,
  });

export const getUsers = () => api.get("/admin/users/all");

export const getPendingUsers = () => api.get("/admin/users/pending");

export const approveUser = (uid, role) =>
  api.put(`/admin/users/${uid}/approve`, null, {
    params: { role },
  });

export const deauthorizeUser = (uid) =>
  api.put(`/admin/users/${uid}/deauthorize`);
