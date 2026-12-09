
import "./globals.css";
import { AudioPlayerProvider } from "@/hooks/AudioPlayerContext";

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
          {children}
        </AudioPlayerProvider>
      </body>
    </html>
  );
}
