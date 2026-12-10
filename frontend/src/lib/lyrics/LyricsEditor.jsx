
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Pause,
  Music2,
  Search,
  LoaderCircle,
  Plus,
  Trash2,
  Eye,
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { useAudioPlayer } from "@/hooks/AudioPlayerContext";
import {
  getEditorSongs,
  getSongLyrics,
  updateSongLyrics,
} from "@/lib/api";

function formatTime(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  const minutes = Math.floor(value / 60);
  const remaining = value % 60;

  return `${minutes}:${remaining.toFixed(2).padStart(5, "0")}`;
}

function createWord(text, start, end) {
  return {
    text,
    start,
    end,
    lineId: 1,
    confidence: null,
  };
}

function makeSnapshot(words, language, source) {
  return JSON.stringify({ words, language, source });
}

export default function LyricsEditor() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    play,
    pause,
    seek,
    selectTrack,
    playTrack,
  } = useAudioPlayer();

  const [editorSongs, setEditorSongs] = useState([]);
  const [selectedSongId, setSelectedSongId] = useState("");
  const [words, setWords] = useState([]);
  const [language, setLanguage] = useState("en");
  const [source, setSource] = useState("automatic");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [search, setSearch] = useState("");
  const [selectedWordIndex, setSelectedWordIndex] = useState(null);
  const [savedSnapshot, setSavedSnapshot] = useState("");

  // LOAD ALL SONGS FOR THE EDITOR
  // Includes both published songs and unpublished drafts.
  useEffect(() => {
    let cancelled = false;

    async function loadEditorSongs() {
      try {
        const data = await getEditorSongs();

        if (cancelled) return;

        const loadedSongs = (data.songs || []).map((song) => ({
          id: song._id,
          songId: song._id,
          title: song.title,
          artist: song.artist,
          album: song.album || "",
          image: song.artworkUrl || "/images/default-cover.jpg",
          audioSrc: song.audioUrl,
          duration: song.duration || 0,
          lyricsId: song.lyricsId || null,
          isPublished: song.isPublished,
        }));

        setEditorSongs(loadedSongs);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load editor songs.");
        }
      }
    }

    loadEditorSongs();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedSong = useMemo(
    () => editorSongs.find((song) => song.id === selectedSongId),
    [editorSongs, selectedSongId]
  );

  const currentSnapshot = makeSnapshot(words, language, source);

  const hasUnsavedChanges =
    Boolean(savedSnapshot) && currentSnapshot !== savedSnapshot;

  // SELECT CURRENT TRACK WHEN AVAILABLE
  useEffect(() => {
    if (
      !selectedSongId &&
      currentTrack?.id &&
      editorSongs.some((song) => song.id === currentTrack.id)
    ) {
      setSelectedSongId(currentTrack.id);
    }
  }, [currentTrack, selectedSongId, editorSongs]);

  // LOAD SELECTED SONG LYRICS
  useEffect(() => {
    if (!selectedSongId) {
      setWords([]);
      setSavedSnapshot("");
      return;
    }

    let cancelled = false;

    async function loadLyrics() {
      try {
        setLoading(true);
        setError("");
        setSaveMessage("");
        setWords([]);
        setSavedSnapshot("");
        setSelectedWordIndex(null);

        const data = await getSongLyrics(selectedSongId);

        if (cancelled) return;

        const loadedWords = (data.words || []).map((word) => ({
          ...word,
        }));

        const loadedLanguage = data.language || "en";
        const loadedSource = data.source || "automatic";

        setWords(loadedWords);
        setLanguage(loadedLanguage);
        setSource(loadedSource);

        setSavedSnapshot(
          makeSnapshot(loadedWords, loadedLanguage, loadedSource)
        );
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load lyrics.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadLyrics();

    return () => {
      cancelled = true;
    };
  }, [selectedSongId]);

  // CHANGE SELECTED SONG
  function handleSongChange(songId) {
    setSelectedSongId(songId);
    setSearch("");

    const song = editorSongs.find((item) => item.id === songId);

    if (song && currentTrack?.id !== songId) {
      selectTrack(song);
    }
  }

  // UPDATE WORD
  function updateWord(index, field, value) {
    setWords((previous) =>
      previous.map((word, wordIndex) =>
        wordIndex === index
          ? {
              ...word,
              [field]:
                field === "text" ? value : Number(value),
            }
          : word
      )
    );

    setSaveMessage("");
  }

  // PREVIEW WORD
  function previewWord(index) {
    const word = words[index];

    if (!word || !selectedSong) return;

    if (currentTrack?.id !== selectedSong.id) {
      playTrack(selectedSong);
      seek(word.start);
      return;
    }

    seek(word.start);
    play();
  }

  // PLAY / PAUSE
  function handlePlayPause() {
    if (!selectedSong) return;

    if (currentTrack?.id !== selectedSong.id) {
      playTrack(selectedSong);
      return;
    }

    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }

  // SEEK AUDIO
  function handleSeek(event) {
    seek(Number(event.target.value));
  }

  // ADD WORD
  function addWord() {
    if (!selectedSongId) return;

    const lastWord = words[words.length - 1];

    const start = lastWord
      ? Number(lastWord.end) || 0
      : currentTime;

    const newWord = createWord(
      "New word",
      start,
      start + 0.3
    );

    setWords((previous) => [...previous, newWord]);
    setSelectedWordIndex(words.length);
    setSearch("");
    setSaveMessage("");
  }

  // DELETE WORD
  function deleteWord(index) {
    setWords((previous) =>
      previous.filter((_, wordIndex) => wordIndex !== index)
    );

    setSelectedWordIndex(null);
    setSaveMessage("");
  }

  // SAVE LYRICS
  async function handleSave() {
    if (!selectedSongId || saving || loading) return;

    setError("");
    setSaveMessage("");

    for (let i = 0; i < words.length; i++) {
      const word = words[i];

      if (!String(word.text || "").trim()) {
        setError(`Word ${i + 1} has empty text.`);
        setSelectedWordIndex(i);
        return;
      }

      if (
        !Number.isFinite(Number(word.start)) ||
        !Number.isFinite(Number(word.end)) ||
        Number(word.start) < 0 ||
        Number(word.end) <= Number(word.start)
      ) {
        setError(`Word ${i + 1} has invalid timestamps.`);
        setSelectedWordIndex(i);
        return;
      }

      if (
        i > 0 &&
        Number(word.start) < Number(words[i - 1].start)
      ) {
        setError(
          `Word ${i + 1} starts before the previous word. Check the timeline order.`
        );
        setSelectedWordIndex(i);
        return;
      }
    }

    const payloadWords = words.map((word) => ({
      ...word,
      text: String(word.text).trim(),
      start: Number(word.start),
      end: Number(word.end),
      lineId: Number.isInteger(Number(word.lineId))
        ? Number(word.lineId)
        : 1,
    }));

    try {
      setSaving(true);

      const result = await updateSongLyrics(selectedSongId, {
        words: payloadWords,
        language,
        source: "manual",
      });

      const savedWords = (
        result.lyrics?.words || payloadWords
      ).map((word) => ({ ...word }));

      const savedLanguage =
        result.lyrics?.language || language;

      const savedSource =
        result.lyrics?.source || "manual";

      setWords(savedWords);
      setLanguage(savedLanguage);
      setSource(savedSource);

      setSavedSnapshot(
        makeSnapshot(savedWords, savedLanguage, savedSource)
      );

      setSaveMessage("Lyrics saved successfully.");
    } catch (err) {
      setError(err.message || "Could not save lyrics.");
    } finally {
      setSaving(false);
    }
  }

  // SEARCH WORDS
  const filteredWords = words
    .map((word, index) => ({
      ...word,
      originalIndex: index,
    }))
    .filter((word) =>
      String(word.text || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  const selectedWord =
    selectedWordIndex !== null
      ? words[selectedWordIndex]
      : null;

  return (
    <main className="lyrics-editor">
      <header className="editor-header">
        <Link href="/lyrics" className="editor-back">
          <ArrowLeft size={18} />
          <span>Back to Experience</span>
        </Link>

        <div className="editor-heading">
          <span>LYRIFLUX STUDIO</span>
          <h1>Lyrics Editor</h1>
          <p>Fine-tune every word of your song.</p>
        </div>

        <div className="editor-status">
          <span className="editor-status-dot" />
          {hasUnsavedChanges
            ? "Unsaved Changes"
            : "All Changes Saved"}
        </div>
      </header>

      <section className="editor-layout">
        <div className="editor-main">
          {/* AUDIO SOURCE */}
          <div className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span className="editor-eyebrow">AUDIO SOURCE</span>
                <h2>Select a song</h2>
              </div>
              <Music2 size={22} />
            </div>

            <select
              className="editor-song-select"
              value={selectedSongId}
              onChange={(event) =>
                handleSongChange(event.target.value)
              }
              disabled={saving}
            >
              <option value="">Choose a song...</option>

              {editorSongs.map((song) => (
                <option key={song.id} value={song.id}>
                  {song.title} — {song.artist}
                  {!song.isPublished ? " (Draft)" : ""}
                </option>
              ))}
            </select>

            {selectedSong && (
              <div className="editor-track">
                <img
                  src={selectedSong.image}
                  alt={selectedSong.title}
                />

                <div className="editor-track-info">
                  <strong>{selectedSong.title}</strong>
                  <span>{selectedSong.artist}</span>

                  {!selectedSong.isPublished && (
                    <span className="editor-note">
                      Unpublished draft
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="editor-audio-controls">
              <button
                className="editor-play-button"
                onClick={handlePlayPause}
                disabled={!selectedSong}
                aria-label="Play or pause"
              >
                {isPlaying && currentTrack?.id === selectedSongId
                  ? <Pause size={20} />
                  : <Play size={20} />}
              </button>

              <div className="editor-progress">
                <input
                  type="range"
                  min="0"
                  max={duration || 1}
                  step="0.01"
                  value={Math.min(currentTime, duration || 1)}
                  onChange={handleSeek}
                  disabled={
                    !selectedSong ||
                    currentTrack?.id !== selectedSongId ||
                    !duration
                  }
                />

                <div className="editor-time">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* WORD TRANSCRIPT */}
          <div className="editor-card">
            <div className="editor-card-heading">
              <div>
                <span className="editor-eyebrow">WORD TRANSCRIPT</span>
                <h2>Lyrics words</h2>
              </div>

              <span className="editor-word-count">
                {words.length} words
              </span>
            </div>

            <div className="editor-toolbar">
              <div className="editor-search">
                <Search size={17} />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search a word..."
                />
              </div>

              <button
                className="editor-add-button"
                onClick={addWord}
                disabled={
                  !selectedSongId || loading || saving
                }
              >
                <Plus size={16} />
                Add Word
              </button>
            </div>

            {loading ? (
              <div className="editor-message">
                <LoaderCircle
                  className="editor-spinner"
                  size={24}
                />
                Loading lyrics...
              </div>
            ) : error && words.length === 0 ? (
              <div className="editor-message editor-error">
                {error}
              </div>
            ) : !selectedSongId ? (
              <div className="editor-message">
                Select a song to load its lyrics.
              </div>
            ) : words.length === 0 ? (
              <div className="editor-message">
                No words yet. Add a word to begin editing.
              </div>
            ) : filteredWords.length === 0 ? (
              <div className="editor-message">
                No matching words.
              </div>
            ) : (
              <div className="editor-word-list">
                {filteredWords.map((word) => {
                  const index = word.originalIndex;
                  const active = selectedWordIndex === index;

                  return (
                    <div
                      className={`editor-word-row ${
                        active ? "selected" : ""
                      }`}
                      key={`${index}-${word.start}`}
                      onClick={() =>
                        setSelectedWordIndex(index)
                      }
                    >
                      <span className="editor-word-number">
                        {index + 1}
                      </span>

                      <input
                        className="editor-word-input"
                        value={word.text}
                        disabled={saving}
                        onClick={(event) =>
                          event.stopPropagation()
                        }
                        onChange={(event) =>
                          updateWord(
                            index,
                            "text",
                            event.target.value
                          )
                        }
                        aria-label={`Edit word ${index + 1}`}
                      />

                      <label className="editor-time-field">
                        <span>START</span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={word.start}
                          disabled={saving}
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          onChange={(event) =>
                            updateWord(
                              index,
                              "start",
                              event.target.value
                            )
                          }
                        />
                      </label>

                      <label className="editor-time-field">
                        <span>END</span>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={word.end}
                          disabled={saving}
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          onChange={(event) =>
                            updateWord(
                              index,
                              "end",
                              event.target.value
                            )
                          }
                        />
                      </label>

                      <button
                        className="editor-icon-button preview"
                        title="Preview word"
                        disabled={saving}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedWordIndex(index);
                          previewWord(index);
                        }}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        className="editor-icon-button delete"
                        title="Delete word"
                        disabled={saving}
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteWord(index);
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {error && words.length > 0 && (
              <div className="editor-feedback error">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {saveMessage && (
              <div className="editor-feedback success">
                <CheckCircle2 size={17} />
                {saveMessage}
              </div>
            )}

            <div className="editor-save-row">
              <span className="editor-note">
                {hasUnsavedChanges
                  ? "You have unsaved edits."
                  : "Your latest changes are saved."}
              </span>

              <button
                className="editor-save-button"
                onClick={handleSave}
                disabled={
                  !selectedSongId ||
                  loading ||
                  saving ||
                  !hasUnsavedChanges
                }
              >
                {saving ? (
                  <LoaderCircle
                    className="editor-spinner"
                    size={17}
                  />
                ) : (
                  <Save size={17} />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>

        {/* WORKSPACE SIDEBAR */}
        <aside className="editor-sidebar">
          <div className="editor-card">
            <span className="editor-eyebrow">WORKSPACE INFO</span>
            <h3>Song overview</h3>

            <div className="editor-stat">
              <span>Total words</span>
              <strong>{words.length}</strong>
            </div>

            <div className="editor-stat">
              <span>Current position</span>
              <strong>{formatTime(currentTime)}</strong>
            </div>

            <div className="editor-stat">
              <span>Audio duration</span>
              <strong>{formatTime(duration)}</strong>
            </div>

            <div className="editor-stat">
              <span>Save status</span>
              <strong>
                {hasUnsavedChanges ? "Pending" : "Saved"}
              </strong>
            </div>
          </div>

          <div className="editor-card editor-selected-word">
            <span className="editor-eyebrow">SELECTED WORD</span>

            {selectedWord ? (
              <>
                <h3>{selectedWord.text || "Empty word"}</h3>

                <div className="editor-stat">
                  <span>Start</span>
                  <strong>
                    {formatTime(selectedWord.start)}
                  </strong>
                </div>

                <div className="editor-stat">
                  <span>End</span>
                  <strong>
                    {formatTime(selectedWord.end)}
                  </strong>
                </div>

                <button
                  className="editor-preview-large"
                  onClick={() =>
                    previewWord(selectedWordIndex)
                  }
                >
                  <Play size={15} />
                  Preview Word
                </button>
              </>
            ) : (
              <p className="editor-note">
                Select a word from the transcript to inspect it.
              </p>
            )}
          </div>

          <div className="editor-tip">
            <Music2 size={21} />
            <h3>Precision matters.</h3>
            <p>
              Edit timestamps in seconds. Preview a word, then save
              your changes to keep them permanently.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}
