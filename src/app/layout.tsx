import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { headers } from "next/headers";
import Script from "next/script";
import {
  CORE_SEO_KEYWORDS,
  DEFAULT_DESCRIPTION,
  DEFAULT_SITE_LOCALE,
  DEFAULT_TWITTER_HANDLE,
} from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = getSiteUrl();
const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const BING_SITE_VERIFICATION = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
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
    default: "Saran R | AI & ML Student, Java & Full-Stack Dev",
    template: "%s | Saran R",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Saran R Portfolio",
  referrer: "origin-when-cross-origin",
  authors: [{ name: "Saran R", url: SITE_URL }],
  keywords: CORE_SEO_KEYWORDS,
  creator: "Saran R",
  publisher: "Saran R",
  category: "technology",
  classification: "Engineering Portfolio",
  appleWebApp: {
    capable: true,
    title: "Saran R",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    email: true,
    address: true,
    telephone: true,
  },
  alternates: {
    canonical: "/",
    types: {
      "text/plain": "/llms.txt",
    },
  },
  verification: {
    ...(GOOGLE_SITE_VERIFICATION ? { google: GOOGLE_SITE_VERIFICATION } : {}),
    ...(BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": BING_SITE_VERIFICATION } }
      : {}),
  },
  openGraph: {
    type: "profile",
    firstName: "Saran",
    lastName: "R",
    username: "technosaran",
    gender: "male",
    title: "Saran R | AI & ML Student, Java & Full-Stack Dev",
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: "Saran R | Developer Portfolio",
    locale: DEFAULT_SITE_LOCALE,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Saran R | AI & ML Engineering Student and Full-Stack Developer",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saran R | AI & ML Student, Java & Full-Stack Dev",
    description: DEFAULT_DESCRIPTION,
    creator: DEFAULT_TWITTER_HANDLE,
    site: DEFAULT_TWITTER_HANDLE,
    images: [
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: "Saran R | AI & ML Engineering Student and Full-Stack Developer",
      },
    ],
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
      { url: "/icon", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "48x48 32x32 16x16", type: "image/x-icon" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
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
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} dark antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://assets.leetcode.com" />
        <link rel="dns-prefetch" href="https://assets.leetcode.com" />
        <link rel="preconnect" href="https://github.com" />
        <link rel="dns-prefetch" href="https://github.com" />
      </head>
      <body className="min-h-screen bg-[#08090f] text-zinc-100 font-sans selection:bg-cyan-500/25 selection:text-cyan-100 overflow-x-clip antialiased max-w-[100vw]">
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
