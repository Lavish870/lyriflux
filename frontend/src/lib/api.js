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

// Public music library: published songs only
export function getSongs() {
  return apiRequest("/api/songs");
}

// Lyrics Editor: published + unpublished songs
export function getEditorSongs() {
  return apiRequest("/api/songs/editor");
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

// Admin: upload audio, word-timed lyrics JSON, and album artwork together.
export function uploadAdminSong({ token, title, artist, album, duration, audio, lyrics, artwork }) {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("artist", artist);
  formData.append("album", album || "");
  formData.append("duration", String(duration || 0));
  formData.append("audio", audio);
  formData.append("lyrics", lyrics);
  formData.append("artwork", artwork);

  return apiRequest("/api/songs/admin-upload", {
    method: "POST",
    headers: {
      "x-admin-upload-token": token,
    },
    body: formData,
  });
}
