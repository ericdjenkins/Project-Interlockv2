import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  variable: "--font-geist-sans",
  src: "./fonts/geist-latin.woff2",
  weight: "100 900",
});

const geistMono = localFont({
  variable: "--font-geist-mono",
  src: "./fonts/geist-mono-latin.woff2",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Project Interlock | Greater Boston 2027 Pilot",
  description:
    "Project Interlock is designing a 2027 Greater Boston pilot connecting Black and Latino students with engineering education, AI learning, mentors, paid experience, and career pathways.",
  metadataBase: new URL("https://projectinterlock.org"),
  openGraph: {
    title: "Project Interlock | Greater Boston 2027 Pilot",
    description: "Learn, Support, Mentor, Experience, Launch: a connected engineering and AI pathway for Black and Latino students.",
    url: "https://projectinterlock.org",
    siteName: "Project Interlock",
    type: "website",
  },
  icons: {
    icon: "/assets/project-interlock-mark.png",
    shortcut: "/assets/project-interlock-mark.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
