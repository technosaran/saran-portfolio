import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import Script from "next/script";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = getSiteUrl();
const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const GA_MEASUREMENT_ID_REGEX = /^(G|GT)-[A-Z0-9]{4,20}$/i;
const rawGaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
const gaMeasurementId = GA_MEASUREMENT_ID_REGEX.test(rawGaMeasurementId)
  ? rawGaMeasurementId
  : null;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#090a0f",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Saran R - AI & ML Engineering Student | Java & Full-Stack Developer",
    template: "%s | Saran R",
  },
  description:
    "Developer portfolio of Saran R - B.Tech Artificial Intelligence & Machine Learning student at Panimalar Engineering College (2023-2027). Building full-stack web applications with Next.js 16, PostgreSQL, Java, and applied ML pipelines.",
  applicationName: "Saran R Portfolio",
  authors: [{ name: "Saran R", url: SITE_URL }],
  keywords: [
    "Saran R",
    "Saran R Portfolio",
    "AI & ML Engineering Student",
    "Java Developer",
    "Full Stack Developer Chennai",
    "Panimalar Engineering College AI",
    "Next.js 16 Developer",
    "TypeScript Full Stack",
    "PostgreSQL Neon Drizzle",
    "PyTorch Deep Learning",
    "Computer Vision Developer",
    "NLP Pipelines SpaCy",
    "technosaran",
    "Saran-R LeetCode",
    "B.Tech AI ML 2027",
    "arthaX Financial Terminal",
    "Chennai Software Developer",
  ],
  creator: "Saran R",
  publisher: "Saran R",
  category: "technology",
  classification: "Engineering Portfolio",
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
  alternates: {
    canonical: "/",
  },
  verification: GOOGLE_SITE_VERIFICATION
    ? { google: GOOGLE_SITE_VERIFICATION }
    : undefined,
  openGraph: {
    type: "profile",
    firstName: "Saran",
    lastName: "R",
    username: "technosaran",
    gender: "male",
    title: "Saran R - AI & ML Engineering Student | Java & Full-Stack Developer",
    description:
      "Developer portfolio of Saran R. B.Tech AI & ML student at Panimalar Engineering College building full-stack Next.js platforms, Java services, and applied ML projects.",
    url: SITE_URL,
    siteName: "Saran R | Developer Portfolio",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Saran R | AI & ML Engineering Student Portfolio",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saran R - AI & ML Engineering Student | Java & Full-Stack Developer",
    description:
      "B.Tech AI & ML engineering student at Panimalar Engineering College building full-stack Next.js platforms, Java applications, and applied ML systems.",
    creator: "@technosaran",
    site: "@technosaran",
    images: ["/twitter-image"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.svg",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const nonce = requestHeaders.get("x-nonce") || undefined;

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark antialiased`}>
      <head>
        <link rel="preconnect" href="https://assets.leetcode.com" />
        <link rel="dns-prefetch" href="https://assets.leetcode.com" />
        <link rel="preconnect" href="https://github.com" />
        <link rel="dns-prefetch" href="https://github.com" />
      </head>
      <body className="min-h-screen bg-[#090a0f] text-zinc-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-200 overflow-x-hidden antialiased max-w-[100vw]">
        {children}
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
              nonce={nonce}
            />
            <Script id="google-analytics" strategy="afterInteractive" nonce={nonce}>
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaMeasurementId)});`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
