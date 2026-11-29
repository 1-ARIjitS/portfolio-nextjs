import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

/* One foundry, two voices: a condensed editorial serif for display, its grotesk sibling for reading and UI. */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-sans",
  display: "swap",
});

/* Code blocks in the blog only. */
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0e13" },
  ],
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://arijitportfolio-sigma.vercel.app"),
  title: "Arijit Samal | Data Scientist & AI Engineer",
  description:
    "Portfolio of Arijit Samal - Data Scientist, AI Engineer, and ML Expert. Explore my journey, projects, and expertise in machine learning, deep learning, and artificial intelligence.",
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
  icons: { icon: "/images/favicon.png" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://arijitportfolio-sigma.vercel.app",
    siteName: "Arijit Samal Portfolio",
    title: "Arijit Samal | Data Scientist & AI Engineer",
    description:
      "Explore the portfolio of Arijit Samal, featuring cutting-edge projects in AI, ML, and data science.",
    images: [
      {
        url: "/images/new_1.jpeg",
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
    images: ["/images/new_1.jpeg"],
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
  verification: {
    google: "your-google-verification-code",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('theme');
    var sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var mode = saved === 'light' || saved === 'dark' ? saved : (sysDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', mode === 'dark');
    document.documentElement.style.colorScheme = mode;
  } catch (e) {}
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
      data-scroll-behavior="smooth"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <div className="relative flex min-h-screen flex-col">
            <Navbar />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
