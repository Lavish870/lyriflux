
"use client";

import { createContext, useContext, useState } from "react";

const LyricsStyleContext = createContext(null);

export function LyricsStyleProvider({ children }) {
  const [lyricsStyleIndex, setLyricsStyleIndex] = useState(0);

  return (
    <LyricsStyleContext.Provider
      value={{ lyricsStyleIndex, setLyricsStyleIndex }}
    >
      {children}
    </LyricsStyleContext.Provider>
  );
}

export function useLyricsStyle() {
  const context = useContext(LyricsStyleContext);

  if (!context) {
    throw new Error(
      "useLyricsStyle must be used inside LyricsStyleProvider"
    );
  }

  return context;
}
