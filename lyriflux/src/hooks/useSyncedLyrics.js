
"use client";

import { useMemo } from "react";
import { useAudioPlayer } from "@/hooks/AudioPlayerContext";
import { findActiveWord } from "@/lib/lyrics/findActiveWord";

export function useSyncedLyrics(lyrics) {
  const { currentTime, currentTrack } = useAudioPlayer();

  const words = lyrics?.words ?? [];

  const activeIndex = useMemo(() => {
    return findActiveWord(words, currentTime);
  }, [words, currentTime]);

  const activeWord =
    activeIndex >= 0 ? words[activeIndex] : null;

  const previousWord =
    activeIndex > 0 ? words[activeIndex - 1] : null;

  const nextWord =
    activeIndex >= 0 && activeIndex < words.length - 1
      ? words[activeIndex + 1]
      : null;

  const isCorrectTrack =
    !lyrics?.trackId ||
    lyrics.trackId === currentTrack?.id;

  return {
    activeIndex: isCorrectTrack ? activeIndex : -1,
    activeWord: isCorrectTrack ? activeWord : null,
    previousWord: isCorrectTrack ? previousWord : null,
    nextWord: isCorrectTrack ? nextWord : null,
    currentTime,
    words,
    hasLyrics: words.length > 0 && isCorrectTrack,
  };
}
