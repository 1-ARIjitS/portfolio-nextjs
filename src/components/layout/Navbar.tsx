"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { Download, Menu, Moon, PenLine, Sun, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers/ThemeProvider";
import { EASE_OUT } from "@/lib/motion";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Education", href: "#education" },
  { name: "Experience", href: "#experience" },
  { name: "Publications", href: "#publications" },
  { name: "Projects", href: "#projects" },
  { name: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const { theme, toggleTheme, isLoaded } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";
  const isBlogPage = pathname.startsWith("/blog");

  useEffect(() => {
    router.prefetch("/blog");
  }, [router]);

  /* Solid bar once the page moves */
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Current section: one observer, a band across the middle of the viewport */
  useEffect(() => {
    if (!isHomePage) return;
    const sections = navigation
      .map((nav) => document.getElementById(nav.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [isHomePage]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const navigateToSection = (href: string) => {
    setIsOpen(false);
    if (isHomePage) {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    router.push(`/${href}`);
  };

  const isActive = (href: string) => isHomePage && activeSection === href.slice(1);

  const themeLabel = theme === "light" ? "Switch to dark theme" : "Switch to light theme";

  const themeIcon = !isLoaded ? (
    <span className="h-4 w-4" />
  ) : theme === "light" ? (
    <Moon className="h-[17px] w-[17px]" strokeWidth={1.6} aria-hidden="true" />
  ) : (
    <Sun className="h-[17px] w-[17px]" strokeWidth={1.6} aria-hidden="true" />
  );

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-200 ease-crisp",
          isScrolled || !isHomePage || isOpen
            ? "border-b border-border bg-background/95"
            : "border-b border-transparent bg-transparent"
        )}
      >
        <nav aria-label="Primary" className="wrap">
          <div className="flex h-16 items-center justify-between gap-6">
            {/* Wordmark */}
            <Link
              href={isHomePage ? "#home" : "/"}
              onClick={(e) => {
                if (isHomePage) {
                  e.preventDefault();
                  navigateToSection("#home");
                }
              }}
              className="wordmark whitespace-nowrap font-heading text-[2rem] leading-none text-foreground"
            >
              ARIJIT<span className="text-signal">.</span>
            </Link>

            {/* Desktop links */}
            <ul className="hidden items-center gap-0.5 lg:flex">
              {navigation.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.name}>
                    <Link
                      href={isHomePage ? item.href : `/${item.href}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToSection(item.href);
                      }}
                      aria-current={active ? "location" : undefined}
                      className={cn(
                        "group relative inline-flex h-10 items-center px-3 text-[0.9375rem] font-medium tracking-[-0.005em] transition-colors duration-150",
                        active ? "text-foreground" : "text-foreground/70 hover:text-foreground"
                      )}
                    >
                      {item.name}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute inset-x-3 bottom-1 h-[2px] origin-left transition-transform duration-200 ease-crisp",
                          active
                            ? "scale-x-100 bg-signal"
                            : "scale-x-0 bg-foreground/40 group-hover:scale-x-100"
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Desktop actions */}
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href="/blog"
                prefetch
                aria-current={isBlogPage ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.9375rem] font-medium tracking-[-0.005em] transition-colors duration-150",
                  isBlogPage
                    ? "bg-secondary text-foreground"
                    : "text-foreground/70 hover:bg-secondary hover:text-foreground"
                )}
              >
                <PenLine className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                Blogs
              </Link>

              <button
                type="button"
                onClick={toggleTheme}
                disabled={!isLoaded}
                aria-label={themeLabel}
                title={themeLabel}
                className="btn-icon h-10 w-10"
              >
                {themeIcon}
              </button>

              <a
                href="/resume/ARIJIT_RESUME.pdf"
                download="Arijit_Samal_Resume.pdf"
                className="btn-primary h-10 px-4 text-[0.9375rem]"
              >
                <Download strokeWidth={1.6} aria-hidden="true" />
                Download CV
              </a>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={toggleTheme}
                disabled={!isLoaded}
                aria-label={themeLabel}
                className="btn-icon"
              >
                {themeIcon}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label={isOpen ? "Close menu" : "Open menu"}
                className="btn-icon text-foreground"
              >
                {isOpen ? (
                  <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile menu: full screen, large serif links */}
      <AnimatePresence>
        {isOpen && (
          <m.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08, ease: EASE_OUT } }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            className="fixed inset-0 z-40 flex flex-col bg-background pt-16 lg:hidden"
          >
            <ul className="wrap flex-1 overflow-y-auto py-6">
              {navigation.map((item, i) => {
                const active = isActive(item.href);
                return (
                  <m.li
                    key={item.name}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT, delay: 0.02 + i * 0.02 }}
                    className="border-b border-border"
                  >
                    <Link
                      href={isHomePage ? item.href : `/${item.href}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToSection(item.href);
                      }}
                      aria-current={active ? "location" : undefined}
                      className={cn(
                        "flex min-h-[60px] items-center justify-between font-[family-name:var(--font-display)] text-[1.875rem] leading-none",
                        active ? "text-foreground" : "text-foreground/70"
                      )}
                    >
                      {item.name}
                      {active && <span className="h-px w-8 bg-signal" aria-hidden="true" />}
                    </Link>
                  </m.li>
                );
              })}
              <m.li
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
              >
                <Link
                  href="/blog"
                  prefetch
                  onClick={() => setIsOpen(false)}
                  className="flex min-h-[60px] items-center gap-3 font-[family-name:var(--font-display)] text-[1.875rem] leading-none text-foreground/70"
                >
                  <PenLine className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                  Blogs
                </Link>
              </m.li>
            </ul>

            <div className="wrap safe-bottom border-t border-border py-4">
              <a
                href="/resume/ARIJIT_RESUME.pdf"
                download="Arijit_Samal_Resume.pdf"
                onClick={() => setIsOpen(false)}
                className="btn-primary w-full"
              >
                <Download strokeWidth={1.6} aria-hidden="true" />
                Download CV
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
