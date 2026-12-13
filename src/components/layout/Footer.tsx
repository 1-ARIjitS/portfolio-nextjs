"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import SocialLinks from "@/components/ui/SocialLinks";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Education", href: "#education" },
  { name: "Experience", href: "#experience" },
  { name: "Publications", href: "#publications" },
  { name: "Projects", href: "#projects" },
  { name: "Contact", href: "#contact" },
];

export default function Footer() {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";

  const scrollToSection = (href: string) => {
    if (isHomePage) {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    router.push(`/${href}`);
  };

  return (
    <footer className="overflow-clip border-t border-border bg-background">
      <div className="wrap pt-16 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Description */}
          <div className="md:col-span-5">
            <h3 className="sr-only">ARIJIT.</h3>
            <p className="max-w-sm text-[1.0625rem] leading-[1.7] text-foreground/75">
              Building the future with AI, Data Science, and Machine Learning. Passionate about
              creating innovative solutions that make a difference.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h4 className="label">Navigation</h4>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-1">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={isHomePage ? item.href : `/${item.href}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.href);
                    }}
                    className="link-draw inline-block py-1 text-[0.9375rem] text-foreground/80 hover:text-foreground"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-4">
            <h4 className="label">Connect</h4>
            <SocialLinks className="mt-4" />

            <div className="mt-6 space-y-2.5 text-[0.9375rem] text-foreground/80">
              <a
                href="mailto:arijit.samal@revolut.com"
                className="flex items-center gap-2.5 hover:text-foreground"
              >
                <Mail className="h-4 w-4 flex-shrink-0 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                <span className="link-draw">arijit.samal@revolut.com</span>
              </a>
              <a
                href="tel:+971505573150"
                className="flex items-center gap-2.5 hover:text-foreground"
              >
                <Phone className="h-4 w-4 flex-shrink-0 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                <span className="link-draw figure">+971 50 557 3150</span>
              </a>
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                <span>Dubai, UAE</span>
              </p>
            </div>
          </div>
        </div>

        {/* Masthead */}
        <p
          aria-hidden="true"
          className="reveal mt-16 select-none whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(4.5rem,21vw,17.5rem)] leading-[0.8] tracking-[-0.045em] text-foreground lg:mt-20"
        >
          ARIJIT<span className="text-signal">.</span>
        </p>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-border py-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p className="figure">© {new Date().getFullYear()} Arijit Samal. All rights reserved.</p>
          <Link href="/blog" className="link-draw hover:text-foreground">
            Blogs
          </Link>
        </div>
      </div>
    </footer>
  );
}
