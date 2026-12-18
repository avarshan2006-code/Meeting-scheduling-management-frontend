import axios from "axios";

const api = axios.create({
  baseURL: "https://meeting-scheduling-management-backend.onrender.com",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to protected API requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Meeting API helpers
export const createMeeting = (meetingData) => api.post("/api/meetings", meetingData);
export const getMyMeetings = () => api.get("/api/meetings/my-meetings");

export default api;