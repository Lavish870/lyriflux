
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { getSongs } from "@/lib/api";

const AudioPlayerContext = createContext(null);
const AudioPlaybackContext = createContext(null);

const EQ_DEFAULTS = {
  bass: true,
  mid: true,
  treble: false,
};

const EQ_GAINS = {
  bass: 9,
  mid: 7,
  treble: 9,
};

export function AudioPlayerProvider({ children }) {
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const pannerRef = useRef(null);
  const filtersRef = useRef({});
  const animationFrameRef = useRef(null);
  const onEndedRef = useRef(null);

  const [currentTrack, setCurrentTrack] = useState(null);
  const [songs, setSongs] = useState([]);
  const [isLoadingSongs, setIsLoadingSongs] = useState(true);
  const [songsError, setSongsError] = useState("");

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const currentTimeRef = useRef(0);
  const lastMeterUpdateRef = useRef(0);
  const [duration, setDuration] = useState(0);

  const [volume, setVolumeState] = useState(0.7);
  const [audioLevel, setAudioLevel] = useState(0);
  const [balance, setBalanceState] = useState(50);

  const [equalizer, setEqualizer] = useState(EQ_DEFAULTS);

  const [isShuffleOn, setIsShuffleOn] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");

  // LOAD SONGS
  useEffect(() => {
    let isMounted = true;

    async function loadSongs() {
      try {
        setIsLoadingSongs(true);
        setSongsError("");

        const data = await getSongs();

        if (isMounted) {
          setSongs(
            (data.songs || []).map((song) => ({
              id: song._id,
              songId: song._id,
              title: song.title,
              artist: song.artist,
              album: song.album || "",
              image:
                song.artworkUrl || "/images/default-cover.jpg",
              audioSrc: song.audioUrl,
              duration: song.duration || 0,
              lyricsId: song.lyricsId || null,
            }))
          );
        }
      } catch (error) {
        if (isMounted) {
          setSongsError(
            error.message || "Failed to load songs."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingSongs(false);
        }
      }
    }

    loadSongs();

    return () => {
      isMounted = false;
    };
  }, []);

  // AUDIO INITIALIZATION
  useEffect(() => {
    const audio = new Audio();

    audio.preload = "metadata";
    audio.volume = volume;

    // Important: set before assigning audio source.
    audio.crossOrigin = "anonymous";

    audioRef.current = audio;

    const updateTime = () => {
      const nextTime = audio.currentTime;
      if (Math.abs(nextTime - currentTimeRef.current) < 0.08) return;
      currentTimeRef.current = nextTime;
      setCurrentTime(nextTime);
    };

    const updateDuration = () => {
      setDuration(
        Number.isFinite(audio.duration) ? audio.duration : 0
      );
    };

    const handleEnded = () => {
      stopMeter();
      onEndedRef.current?.();
    };

    const handlePlay = () => setIsPlaying(true);

    const handlePause = () => {
      setIsPlaying(false);
      stopMeter();
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.pause();

      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      audioContextRef.current?.close();

      audioRef.current = null;
    };
  }, []);

  // WEB AUDIO API
  const setupAnalyser = useCallback(async () => {
    if (audioContextRef.current) {
      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }

      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      console.warn("Web Audio API unavailable.");
      return;
    }

    const audioContext = new AudioContextClass();

    const source = audioContext.createMediaElementSource(audio);

    const bass = audioContext.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 140;

    const mid = audioContext.createBiquadFilter();
    mid.type = "peaking";
    mid.frequency.value = 1000;
    mid.Q.value = 0.8;

    const treble = audioContext.createBiquadFilter();
    treble.type = "highshelf";
    treble.frequency.value = 7500;

    const panner = audioContext.createStereoPanner();

    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;

    bass.gain.value = equalizer.bass ? EQ_GAINS.bass : 0;
    mid.gain.value = equalizer.mid ? EQ_GAINS.mid : 0;
    treble.gain.value = equalizer.treble ? EQ_GAINS.treble : 0;

    panner.pan.value = (balance - 50) / 50;

    source.connect(bass);
    bass.connect(mid);
    mid.connect(treble);
    treble.connect(panner);
    panner.connect(analyser);
    analyser.connect(audioContext.destination);

    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    pannerRef.current = panner;

    filtersRef.current = { bass, mid, treble };

    await audioContext.resume();
  }, [balance, equalizer]);

  // AUDIO METER
  const startMeter = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    const data = new Uint8Array(analyser.fftSize);

    const updateMeter = () => {
      if (!audioRef.current || audioRef.current.paused) {
        animationFrameRef.current = null;
        return;
      }

      analyser.getByteTimeDomainData(data);

      let sum = 0;

      for (let i = 0; i < data.length; i++) {
        const sample = (data[i] - 128) / 128;
        sum += sample * sample;
      }

      const rms = Math.sqrt(sum / data.length);

      // Keep the VU meter responsive without forcing 60 React renders per second.
      const now = performance.now();
      if (now - lastMeterUpdateRef.current >= 80) {
        lastMeterUpdateRef.current = now;
        setAudioLevel(Math.min(100, Math.round(rms * 250)));
      }

      animationFrameRef.current =
        requestAnimationFrame(updateMeter);
    };

    updateMeter();
  }, []);

  const stopMeter = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    setAudioLevel(0);
  }, []);

  // PLAY
  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;

    try {
      await setupAnalyser();
      await audio.play();
      startMeter();
    } catch (error) {
      console.error("Audio playback failed:", error);
      setIsPlaying(false);
    }
  }, [setupAnalyser, startMeter]);

  // PAUSE
  const pause = useCallback(() => {
    audioRef.current?.pause();
    stopMeter();
  }, [stopMeter]);

  // TOGGLE PLAY / PAUSE
  const togglePlay = useCallback(() => {
    if (audioRef.current?.paused) {
      play();
    } else {
      pause();
    }
  }, [play, pause]);

  // SELECT WITHOUT PLAYING
  const selectTrack = useCallback((track) => {
    const audio = audioRef.current;

    if (!audio || !track?.audioSrc) return;

    audio.pause();
    audio.src = track.audioSrc;
    audio.load();

    stopMeter();

    setCurrentTrack(track);
    currentTimeRef.current = 0;
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
  }, [stopMeter]);

  // SELECT AND PLAY
  const playTrack = useCallback(async (track) => {
    const audio = audioRef.current;

    if (!audio || !track?.audioSrc) return;

    audio.pause();
    stopMeter();

    setCurrentTrack(track);
    currentTimeRef.current = 0;
    setCurrentTime(0);
    setDuration(0);

    // crossOrigin was configured before this source assignment.
    audio.src = track.audioSrc;
    audio.load();

    try {
      await setupAnalyser();
      await audio.play();
      startMeter();
    } catch (error) {
      console.error("Audio playback failed:", error);
      setIsPlaying(false);
    }
  }, [setupAnalyser, startMeter, stopMeter]);

  // SEEK
  const seek = useCallback((time) => {
    const audio = audioRef.current;

    if (!audio || !Number.isFinite(audio.duration)) return;

    const safeTime = Math.max(0, Math.min(time, audio.duration));

    audio.currentTime = safeTime;
    currentTimeRef.current = safeTime;
    setCurrentTime(safeTime);
  }, []);

  // VOLUME
  const setVolume = useCallback((value) => {
    const safeVolume = Math.max(0, Math.min(1, value));

    if (audioRef.current) {
      audioRef.current.volume = safeVolume;
    }

    setVolumeState(safeVolume);
  }, []);

  // BALANCE
  const setBalance = useCallback((value) => {
    const safeValue = Math.max(0, Math.min(100, value));

    setBalanceState(safeValue);

    if (pannerRef.current) {
      pannerRef.current.pan.value =
        (safeValue - 50) / 50;
    }
  }, []);

  // EQUALIZER
  const setEqBand = useCallback((band, enabled) => {
    if (!Object.hasOwn(EQ_GAINS, band)) return;

    setEqualizer((previous) => ({
      ...previous,
      [band]: enabled,
    }));

    const filter = filtersRef.current[band];

    if (filter && audioContextRef.current) {
      filter.gain.setTargetAtTime(
        enabled ? EQ_GAINS[band] : 0,
        audioContextRef.current.currentTime,
        0.04
      );
    }
  }, []);

  // SHUFFLE
  const toggleShuffle = useCallback(() => {
    setIsShuffleOn((previous) => !previous);
  }, []);

  // REPEAT
  const toggleRepeat = useCallback(() => {
    setRepeatMode((previous) => {
      if (previous === "off") return "all";
      if (previous === "all") return "one";
      return "off";
    });
  }, []);

  // NEXT
  const nextTrack = useCallback(() => {
    if (!currentTrack || songs.length === 0) return;

    const currentIndex = songs.findIndex(
      (song) => song.id === currentTrack.id
    );

    if (currentIndex === -1) return;

    let nextIndex;

    if (isShuffleOn && songs.length > 1) {
      const availableIndexes = songs
        .map((_, index) => index)
        .filter((index) => index !== currentIndex);

      nextIndex =
        availableIndexes[
          Math.floor(Math.random() * availableIndexes.length)
        ];
    } else {
      nextIndex = (currentIndex + 1) % songs.length;
    }

    playTrack(songs[nextIndex]);
  }, [currentTrack, songs, isShuffleOn, playTrack]);

  // PREVIOUS
  const previousTrack = useCallback(() => {
    if (!currentTrack || songs.length === 0) return;

    if (audioRef.current && audioRef.current.currentTime > 3) {
      seek(0);
      return;
    }

    const currentIndex = songs.findIndex(
      (song) => song.id === currentTrack.id
    );

    if (currentIndex === -1) return;

    const previousIndex =
      (currentIndex - 1 + songs.length) % songs.length;

    playTrack(songs[previousIndex]);
  }, [currentTrack, songs, playTrack, seek]);

  // TRACK ENDED
  const handleTrackEnded = useCallback(() => {
    if (repeatMode === "one") {
      if (currentTrack) playTrack(currentTrack);
      return;
    }

    const currentIndex = songs.findIndex(
      (song) => song.id === currentTrack?.id
    );

    const isLastTrack = currentIndex === songs.length - 1;

    if (
      repeatMode === "off" &&
      !isShuffleOn &&
      isLastTrack
    ) {
      setIsPlaying(false);
      currentTimeRef.current = 0;
      setCurrentTime(0);
      return;
    }

    nextTrack();
  }, [
    repeatMode,
    currentTrack,
    songs,
    isShuffleOn,
    nextTrack,
    playTrack,
  ]);

  onEndedRef.current = handleTrackEnded;

  // CONTEXT VALUE
  const value = useMemo(() => ({
    currentTrack,
    songs,
    isLoadingSongs,
    songsError,

    isPlaying,
    duration,
    volume,
    balance,
    equalizer,

    isShuffleOn,
    repeatMode,

    play,
    pause,
    togglePlay,
    selectTrack,
    playTrack,
    seek,
    setVolume,
    setBalance,
    setEqBand,

    toggleShuffle,
    toggleRepeat,
    nextTrack,
    previousTrack,
  }), [
    currentTrack,
    songs,
    isLoadingSongs,
    songsError,
    isPlaying,
    duration,
    volume,
    balance,
    equalizer,
    isShuffleOn,
    repeatMode,
    play,
    pause,
    togglePlay,
    selectTrack,
    playTrack,
    seek,
    setVolume,
    setBalance,
    setEqBand,
    toggleShuffle,
    toggleRepeat,
    nextTrack,
    previousTrack,
  ]);

  const playbackValue = useMemo(
    () => ({ currentTime, audioLevel }),
    [currentTime, audioLevel]
  );

  return (
    <AudioPlayerContext.Provider value={value}>
      <AudioPlaybackContext.Provider value={playbackValue}>
        {children}
      </AudioPlaybackContext.Provider>
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const context = useContext(AudioPlayerContext);

  if (!context) {
    throw new Error(
      "useAudioPlayer must be used inside AudioPlayerProvider"
    );
  }

  return context;
}

export function useAudioPlayback() {
  const context = useContext(AudioPlaybackContext);

  if (!context) {
    throw new Error(
      "useAudioPlayback must be used inside AudioPlayerProvider"
    );
  }

  return context;
}
