"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  AudioLines,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  Music2,
  UploadCloud,
  FileJson,
  XCircle,
} from "lucide-react";
import { uploadAdminSong } from "@/lib/api";

const initialForm = {
  title: "",
  artist: "",
  album: "",
  duration: "",
};

export default function AdminSongUploadPage() {
  const [form, setForm] = useState(initialForm);
  const [token, setToken] = useState("");
  const [audio, setAudio] = useState(null);
  const [lyrics, setLyrics] = useState(null);
  const [artwork, setArtwork] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback(null);

    if (!token.trim() || !form.title.trim() || !form.artist.trim()) {
      setFeedback({
        type: "error",
        message: "Admin token, song title and artist are required.",
      });
      return;
    }

    if (!audio || !lyrics || !artwork) {
      setFeedback({
        type: "error",
        message: "Select the audio file, lyrics JSON and album artwork.",
      });
      return;
    }

    setBusy(true);

    try {
      const result = await uploadAdminSong({
        token,
        ...form,
        duration: Number(form.duration || 0),
        audio,
        lyrics,
        artwork,
      });

      setFeedback({
        type: "success",
        message: `${result.song.title} was uploaded and published. ${result.lyrics.totalWords} timed words imported.`,
      });
      setForm(initialForm);
      setAudio(null);
      setLyrics(null);
      setArtwork(null);
      event.target.reset();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.message || "Upload failed. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-upload-page">
      <div className="admin-upload-shell">
        <Link href="/" className="admin-upload-back">
          <ArrowLeft size={16} />
          Back to LYRIFLUX
        </Link>

        <header className="admin-upload-header">
          <span className="admin-upload-eyebrow">LYRIFLUX · CONTENT MANAGEMENT</span>
          <h1>Upload a <em>new track.</em></h1>
          <p>
            Add the audio, your prepared word-timed lyrics JSON, and the album
            artwork. A complete upload is published automatically.
          </p>
        </header>

        <form className="admin-upload-form" onSubmit={handleSubmit}>
          <section className="admin-upload-card">
            <div className="admin-upload-card-heading">
              <div>
                <span>01 / TRACK DETAILS</span>
                <h2>Song information</h2>
              </div>
              <Music2 size={22} />
            </div>

            <div className="admin-upload-fields">
              <label>
                Song title
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="e.g. Tu Mil Jaaye"
                  required
                />
              </label>
              <label>
                Artist
                <input
                  name="artist"
                  value={form.artist}
                  onChange={updateField}
                  placeholder="Artist name"
                  required
                />
              </label>
              <label>
                Album <span className="admin-optional">OPTIONAL</span>
                <input
                  name="album"
                  value={form.album}
                  onChange={updateField}
                  placeholder="Album name"
                />
              </label>
              <label>
                Duration in seconds <span className="admin-optional">OPTIONAL</span>
                <input
                  name="duration"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.duration}
                  onChange={updateField}
                  placeholder="0"
                />
              </label>
            </div>
          </section>

          <section className="admin-upload-card">
            <div className="admin-upload-card-heading">
              <div>
                <span>02 / MEDIA FILES</span>
                <h2>Track assets</h2>
              </div>
              <UploadCloud size={22} />
            </div>

            <div className="admin-file-grid">
              <label className="admin-file-picker">
                <AudioLines size={24} />
                <strong>Audio file</strong>
                <span>MP3, WAV, M4A or FLAC · max 100 MB</span>
                <b>{audio ? audio.name : "Choose audio"}</b>
                <input
                  type="file"
                  accept=".mp3,.wav,.m4a,.flac,audio/*"
                  onChange={(event) => setAudio(event.target.files?.[0] || null)}
                  required
                />
              </label>

              <label className="admin-file-picker">
                <FileJson size={24} />
                <strong>Word-timed lyrics JSON</strong>
                <span>JSON with words: text, start, end, lineId, confidence</span>
                <b>{lyrics ? lyrics.name : "Choose lyrics JSON"}</b>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={(event) => setLyrics(event.target.files?.[0] || null)}
                  required
                />
              </label>

              <label className="admin-file-picker">
                <ImagePlus size={24} />
                <strong>Album artwork</strong>
                <span>JPG, PNG or WebP</span>
                <b>{artwork ? artwork.name : "Choose artwork"}</b>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/*"
                  onChange={(event) => setArtwork(event.target.files?.[0] || null)}
                  required
                />
              </label>
            </div>
            <p className="admin-upload-note">
              Lyrics timestamps are imported as supplied. This page does not
              generate, align, or manually edit word timings.
            </p>
          </section>

          <section className="admin-upload-card admin-security-card">
            <div className="admin-upload-card-heading">
              <div>
                <span>03 / AUTHORIZATION</span>
                <h2>Admin access</h2>
              </div>
              <LockKeyhole size={22} />
            </div>
            <label>
              Admin upload token
              <input
                type="password"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="Enter ADMIN_UPLOAD_TOKEN"
                autoComplete="off"
                required
              />
            </label>
            <p className="admin-upload-note">
              The token is sent only with this upload request and is not saved
              in the browser.
            </p>
          </section>

          {feedback && (
            <div className={`admin-upload-feedback ${feedback.type}`}>
              {feedback.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <XCircle size={18} />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="admin-upload-submit-row">
            <p>All three files are required. Successful uploads publish immediately.</p>
            <button type="submit" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="admin-upload-spinner" size={17} />
                  Uploading…
                </>
              ) : (
                <>
                  <UploadCloud size={17} />
                  Upload & Publish
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
