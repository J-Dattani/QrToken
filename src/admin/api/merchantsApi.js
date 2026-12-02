
import { adminApiRequest } from "./adminApi";

export function getAdminMerchants(params = "") {
  return adminApiRequest(`/admin/merchants${params}`);
}

export function getAdminMerchantById(id) {
  return adminApiRequest(`/admin/merchants/${id}`);
}

export function updateMerchantStatus(id, status) {
  return adminApiRequest(`/admin/merchants/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function updateMerchantKyc(id, payload) {
  return adminApiRequest(`/admin/merchants/${id}/kyc`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function updateMerchantPlan(id, plan) {
  return adminApiRequest(`/admin/merchants/${id}/plan`, {
    method: "PATCH",
    body: JSON.stringify({ plan }),
  });
}
