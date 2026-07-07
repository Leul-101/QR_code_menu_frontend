import api from "./api.js";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

// Total QR code scans (StatisticsPage's "Total QR Scans" hero card).
// Backed by GET /analytics/scans -> { count }, which counts every row in
// the QrScan table (see backend analytics_service.js). Recorded
// automatically by session_middleware.js on every visit to /menu, so this
// grows on its own with no other wiring needed.
export const getScanCount = async () => {
  if (USE_MOCK) {
    return 248;
  }
  const res = await api.get("/analytics/scans");
  return res.data.count;
};
