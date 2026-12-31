
const API_BASE_URL = "http://127.0.0.1:8000";

export async function apiRequest(endpoint, options = {}) {

  // Get the patient's authentication token
  const token =
    localStorage.getItem("access_token") ||
    sessionStorage.getItem("access_token");

  // Prepare request headers
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Attach token when available
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Send API request
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data.detail === "string"
        ? data.detail
        : "Something went wrong. Please try again.";

    throw new Error(message);
  }

  return data;
}

export default apiRequest;
