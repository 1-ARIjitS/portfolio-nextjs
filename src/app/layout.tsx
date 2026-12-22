import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Analytics from "@/components/Analytics";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { SITE_URL } from "@/lib/seo";

/* Newsreader (OFL) cut down to the one weight and the letters used here: 20 KB instead of 132 */
const newsreader = localFont({
  src: "./fonts/newsreader.woff2",
  weight: "400",
  variable: "--font-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Arijit Samal | Data Scientist & AI Engineer",
  // under 160 characters, so search results print all of it
  description:
    "Portfolio of Arijit Samal, Data Scientist and AI Engineer. Explore my journey, projects and expertise in machine learning, deep learning and AI.",
  keywords: [
    "Arijit Samal",
    "Data Scientist",
    "AI Engineer",
    "Machine Learning",
    "Deep Learning",
    "Portfolio",
    "BDMA",
    "Erasmus Mundus",
  ],
  authors: [{ name: "Arijit Samal" }],
  creator: "Arijit Samal",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Arijit Samal",
    title: "Arijit Samal | Data Scientist & AI Engineer",
    description:
      "Explore the portfolio of Arijit Samal, featuring cutting-edge projects in AI, ML, and data science.",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "Arijit Samal - Data Scientist & AI Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Arijit Samal | Data Scientist & AI Engineer",
    description:
      "Explore the portfolio of Arijit Samal, featuring cutting-edge projects in AI, ML, and data science.",
    images: ["/images/og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // the code from Google Search Console's "HTML tag" method
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

/* Before anything is painted: the theme, and `loading`, which keeps the logos back until the portrait has arrived */
const initScript = `
(function() {
  var root = document.documentElement, saved;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  root.classList.add('loading');
  addEventListener('load', function() { root.classList.remove('loading'); });
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${instrumentSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="flex min-h-svh flex-col antialiased" suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main-content" className="grow">
          {children}
        </main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
