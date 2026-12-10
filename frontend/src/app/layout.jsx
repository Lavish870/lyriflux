
import "./globals.css";
import { AudioPlayerProvider } from "@/hooks/AudioPlayerContext";
import { LyricsStyleProvider } from "@/context/LyricsStyleContext";

export const metadata = {
  title: "LYRIFLUX — Feel the Words in Motion",
  description:
    "Experience music through cinematic, word-by-word animated lyrics.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AudioPlayerProvider>
          <LyricsStyleProvider>
            {children}
          </LyricsStyleProvider>
        </AudioPlayerProvider>
      </body>
    </html>
  );
}
