import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Learnova | Learning Made Smarter",
  description:
    "Learnova connects students and teachers to share knowledge and solve academic doubts."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
