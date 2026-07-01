import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const title = "Constellation · the Vercel ecosystem";
const description =
  "An interactive 3D map of the Vercel ecosystem. Products as nodes floating in space, connected by real physics: Next.js, the AI stack, infra, storage, devtools and observability.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Vercel",
    "ecosystem",
    "Next.js",
    "AI SDK",
    "3D graph",
    "force graph",
    "Geist",
  ],
  authors: [{ name: "Constellation" }],
  openGraph: {
    title,
    description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark`}
    >
      <body>{children}</body>
    </html>
  );
}
