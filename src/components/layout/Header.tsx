"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import Monogram from "@/components/Monogram";

const sections = ["Education", "Experience", "Publications", "Projects", "Moments", "Contact"];

/** Night falls over the page, or day rises (see ::view-transition in globals.css). Browsers ignore clicks while that runs, so
    a press ends it and goes through to what lies under it. */
function toggleTheme() {
  const root = document.documentElement;
  const change = () => {
    const theme = root.classList.toggle("dark") ? "dark" : "light";
    root.style.colorScheme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // storage blocked: the choice lasts for this page only
    }
  };
  if (!document.startViewTransition) return change();

  const transition = document.startViewTransition(change);
  const onPress = () => {
    transition.skipTransition();
    const onClick = ({ target, clientX, clientY }: MouseEvent) => {
      if (target === root) document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("a, button, summary")?.click();
    };
    addEventListener("click", onClick, { once: true });
  };
  addEventListener("pointerdown", onPress, { once: true });
  transition.finished.finally(() => removeEventListener("pointerdown", onPress));
  transition.ready.catch(() => {}); // ended before it began: nothing to report
}

/** Pages change the moment a mouse button goes down, before it is released, and open at their top. Back and Forward return
    to where the page was left. */
function useNavigation(pathname: string) {
  const router = useRouter();
  const places = useRef(new Map<string, number>());
  const landing = useRef<number>(undefined);

  useLayoutEffect(() => {
    if (landing.current === undefined) return;
    scrollTo(0, landing.current);
    // landed: from here on the browser may keep the place again, for a reload
    requestAnimationFrame(() => requestAnimationFrame(() => (history.scrollRestoration = "auto")));
  }, [pathname]);

  useEffect(() => {
    const { classList } = document.documentElement;
    let pressed: string | null = null;

    const linkOf = (e: MouseEvent) =>
      e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
        ? null
        : (e.target as Element).closest<HTMLAnchorElement>("a[href^='/'], a[href^='#']");

    const visit = (path: string) => {
      places.current.set(location.pathname, scrollY);
      history.scrollRestoration = "manual"; // this entry's place is ours to restore: Chrome would go to its last heading
      landing.current = 0;
      classList.add("lazy"); // see .prose in globals.css
      router.push(path);
    };

    const onPress = (e: PointerEvent) => {
      const path = e.pointerType === "mouse" ? linkOf(e)?.pathname : undefined;
      pressed = path && path !== location.pathname ? path : null;
      if (pressed) visit(pressed);
    };
    const onClick = (e: MouseEvent) => {
      const link = linkOf(e);
      if (link && link.pathname === pressed) {
        e.preventDefault(); // it went on the press
      } else if (link && link.pathname !== location.pathname) {
        e.preventDefault();
        visit(link.pathname);
      } else if (link?.hash) {
        classList.remove("lazy");
        // Next.js cannot go back to an entry without its own state, and a jump within the page makes one
        const { state } = history;
        setTimeout(() => history.replaceState(state, ""));
      }
      pressed = null;
    };
    const onReturn = () => {
      landing.current = places.current.get(location.pathname);
      classList.remove("lazy");
    };

    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("click", onClick, true);
    addEventListener("popstate", onReturn);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("click", onClick, true);
      removeEventListener("popstate", onReturn);
    };
  }, [router]);
}

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState("");
  useNavigation(pathname);

  useEffect(() => {
    if (!isHome) return;
    // a thin band above the middle of the window decides which section is being read
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" }
    );
    ["home", ...sections.map((s) => s.toLowerCase())].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [isHome]);

  const links = sections.map((name) => {
    const id = name.toLowerCase();
    return (
      <a
        key={name}
        href={`#${id}`}
        aria-current={active === id ? "location" : undefined}
        onClick={() => document.getElementById("menu")?.hidePopover()}
        className="nav-link"
      >
        {name}
      </a>
    );
  });

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="section flex h-[var(--bar)] items-center justify-between gap-2">
        <div className="flex items-center gap-1 lg:flex-1">
          {isHome && (
            <button type="button" popoverTarget="menu" aria-label="Sections menu" className="-ml-2.5 grid h-11 w-11 place-items-center text-signal lg:hidden">
              <Menu className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
          <Link href="/" aria-label="Arijit Samal, home" className="brand">
            <Monogram drawn />
          </Link>
        </div>
        {isHome && (
          <nav aria-label="Sections">
            <div className="hidden gap-8 lg:flex">{links}</div>
            <div id="menu" popover="auto" className="menu">
              {links}
            </div>
          </nav>
        )}
        <div className="flex items-center justify-end gap-1 sm:gap-2 lg:flex-1">
          <Link href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined} className="button">
            {/* a pen nib */}
            <svg viewBox="0 0 24 24" className="nib h-5 w-5 fill-current" aria-hidden="true">
              <path fillRule="evenodd" d="M8.6 1.5h6.8v2.6H8.6V1.5Zm.35 4.1h6.1c.4 2.1 1.35 3.75 2.75 5.1.62.6.72 1.55.24 2.27L12.75 21.4v-7.2a1.95 1.95 0 1 0-1.5 0v7.2L5.96 12.97c-.48-.72-.38-1.67.24-2.27 1.4-1.35 2.35-3 2.75-5.1Z" />
            </svg>
            <span className="word">Blogs</span>
          </Link>
          <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark theme" className="-mr-2.5 grid h-11 w-11 place-items-center text-signal">
            {/* a sun; in the dark its rays go and a bite turns it into a moon */}
            <svg viewBox="0 0 24 24" className="theme-mark h-6 w-6" aria-hidden="true">
              <mask id="moon">
                <rect width="24" height="24" fill="#fff" />
                <circle className="bite" cx="12" cy="12" r="7" fill="#000" />
              </mask>
              <circle className="disc" cx="12" cy="12" r="8.5" fill="currentColor" mask="url(#moon)" />
              <path className="rays" d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
