
const BASE_URL = "https://qrcode-ac0d.onrender.com/api";

function getAdminToken() {
  return localStorage.getItem("adminToken");
}

export async function adminApiRequest(endpoint, options = {}) {
  const token = getAdminToken();

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Request failed (${response.status})`
    );
  }

  return data;
}
