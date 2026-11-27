
import { adminApiRequest } from "./adminApi";

export function getAdminMerchants() {
  return adminApiRequest("/admin/merchants");
}

export function getAdminMerchantById(id) {
  return adminApiRequest(`/admin/merchants/${id}`);
}

export function updateMerchantKyc(id, payload) {
  return adminApiRequest(`/admin/merchants/${id}/kyc`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
