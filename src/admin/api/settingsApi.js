import { adminApiRequest } from "./adminApi";

// Fetch global platform settings
export function getAdminSettings() {
  return adminApiRequest("/admin/settings");
}

// Update global platform settings
export function updateAdminSettings(payload) {
  return adminApiRequest("/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
