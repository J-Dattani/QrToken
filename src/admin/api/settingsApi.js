import { adminApiRequest } from "./adminApi";

// Fetch global platform settings
export function getAdminSettings() {
  return adminApiRequest("/admin/settings");
}
