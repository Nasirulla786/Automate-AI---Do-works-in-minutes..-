const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}/api/auth${path}`, {
    credentials: "include",
    ...options,
  });
  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export async function loginWithFirebase(firebaseUser) {
  const Firebase_token = await firebaseUser.getIdToken();
  const result = await request("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Firebase_token }),
  });
  return result.user;
}

export async function getCurrentUser() {
  const result = await request("/current-user");
  return result.user;
}

export function logoutFromApi() {
  return request("/logout", { method: "POST" });
}
