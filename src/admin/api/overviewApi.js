
import { adminApiRequest } from "./adminApi";

export function getAdminOverview() {
  return adminApiRequest("/admin/overview");
}
