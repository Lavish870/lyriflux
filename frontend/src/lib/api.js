
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || data.error || `API request failed: ${response.status}`
    );
  }

  return data;
}

export function getSongs() {
  return apiRequest("/api/songs");
}

export function getSongLyrics(songId) {
  return apiRequest(`/api/lyrics/${songId}`);
}

export function updateSongLyrics(songId, payload) {
  return apiRequest(`/api/lyrics/${songId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
