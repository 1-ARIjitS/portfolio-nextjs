import Image from "next/image";
import { ArrowDown, Download, Mail } from "lucide-react";
import RoleHeadline, { type Role } from "@/components/ui/WordRoll";
import HeroTerrain from "@/components/ui/HeroTerrain";
import SocialLinks from "@/components/ui/SocialLinks";

const techStack = ["ML", "AI", "NLP", "DL", "Gen-AI", "LLM", "Big Data"];

const roles: Role[] = [
  { word: "Data Scientist", article: "a" },
  { word: "AI Engineer", article: "an" },
  { word: "ML Engineer", article: "a" },
  { word: "Software Engineer", article: "a" },
];

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function HeroSection() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative overflow-clip bg-background"
    >
      <HeroTerrain />

      {/* The typographic grid, shown faintly behind the hero only */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="wrap h-full">
          <div className="column-guides h-full enter-fade" style={delay(60)} />
        </div>
      </div>

      <div className="wrap relative flex min-h-[100svh] flex-col pt-[calc(var(--nav-h)+48px)] pb-10 lg:pt-[calc(var(--nav-h)+40px)] lg:pb-12">
        <div className="grid flex-1 items-center gap-x-12 gap-y-14 lg:grid-cols-12">
          {/* Words */}
          <div className="hero-words min-w-0 lg:col-span-7">
            <h1 id="hero-title" className="display-hero text-foreground">
              <RoleHeadline roles={roles} delays={[40, 90]} />
            </h1>

            <div className="mt-9 max-w-[33rem] lg:mt-11">
              <div className="h-px bg-foreground/15 enter-rule" style={delay(60)} aria-hidden="true" />
              <p
                className="enter flex flex-wrap items-center gap-x-3 gap-y-1 py-4 text-[1.0625rem] font-medium text-foreground/85"
                style={delay(210)}
              >
                {techStack.map((tech, index) => (
                  <span key={tech} className="inline-flex items-center gap-3 whitespace-nowrap">
                    <span className="transition-colors duration-150 hover:text-signal">{tech}</span>
                    {index < techStack.length - 1 && (
                      <span className="text-signal/50" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </p>
              <div className="h-px bg-foreground/15 enter-rule" style={delay(220)} aria-hidden="true" />
            </div>

            <div className="enter mt-9 flex flex-col gap-3 xs:flex-row" style={delay(250)}>
              <a href="mailto:arijit.samal@revolut.com" className="btn-primary btn-accent">
                <Mail strokeWidth={1.6} aria-hidden="true" />
                Hire Me
              </a>
              <a
                href="/resume/ARIJIT_RESUME.pdf"
                download="Arijit_Samal_Resume.pdf"
                className="btn-secondary btn-accent-outline"
              >
                <Download strokeWidth={1.6} aria-hidden="true" />
                Download CV
              </a>
            </div>

            <SocialLinks className="enter mt-8" style={delay(290)} />
          </div>

          {/* Portrait */}
          <div className="min-w-0 lg:col-span-5">
            <div
              className="relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-[6px] bg-secondary sm:max-w-[420px] lg:max-w-none"
            >
              <Image
                src="/images/portrait.webp"
                alt="Arijit Samal - Data Scientist & AI Engineer"
                fill
                priority
                sizes="(min-width: 1240px) 440px, (min-width: 1024px) 38vw, (min-width: 640px) 420px, 90vw"
                className="enter-settle object-cover"
                style={delay(60)}
              />
            </div>
          </div>
        </div>

        <div className="enter mt-12 hidden justify-center sm:flex" style={delay(450)}>
          <a
            href="#about"
            className="link-draw inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            Scroll Down
            <ArrowDown className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
