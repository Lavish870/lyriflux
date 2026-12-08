
import "./globals.css";

export const metadata = {
  title: "LYRIFLUX — Feel the Words in Motion",
  description:
    "Experience music through cinematic, word-by-word animated lyrics.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
