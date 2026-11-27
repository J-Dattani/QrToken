import { adminApiRequest } from "./adminApi";

export function getAdminTransactions() {
  return adminApiRequest("/admin/transactions");
}