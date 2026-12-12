import Image from "next/image";
import { ArrowDown, Award, Download, Github, GraduationCap, Linkedin, Mail } from "lucide-react";
import RoleHeadline, { type Role } from "@/components/ui/WordRoll";
import CursorSpotlight from "@/components/ui/CursorSpotlight";
import HeroTerrain from "@/components/ui/HeroTerrain";

const socialLinks = [
  {
    name: "GitHub",
    href: "https://github.com/1-ARIjitS",
    icon: Github,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/arijit-samal1",
    icon: Linkedin,
  },
  {
    name: "Google Scholar",
    href: "https://scholar.google.com/citations?user=ePzEMRMAAAAJ&hl=en&authuser=1",
    icon: GraduationCap,
  },
  {
    name: "Devpost",
    href: "https://devpost.com/arijits19",
    icon: Award,
  },
  {
    name: "Email",
    href: "mailto:arijit.samal@revolut.com",
    icon: Mail,
  },
];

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
      <CursorSpotlight />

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
                className="enter flex flex-wrap items-center gap-x-3 gap-y-1 py-4 text-[1.0625rem] text-foreground/85"
                style={delay(210)}
              >
                {techStack.map((tech, index) => (
                  <span key={tech} className="inline-flex items-center gap-3 whitespace-nowrap">
                    <span>{tech}</span>
                    {index < techStack.length - 1 && (
                      <span className="text-foreground/25" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </p>
              <div className="h-px bg-foreground/15 enter-rule" style={delay(220)} aria-hidden="true" />
            </div>

            <div className="enter mt-9 flex flex-col gap-3 xs:flex-row" style={delay(250)}>
              <a href="mailto:arijit.samal@revolut.com" className="btn-primary">
                <Mail strokeWidth={1.6} aria-hidden="true" />
                Hire Me
              </a>
              <a
                href="/resume/ARIJIT_RESUME.pdf"
                download="Arijit_Samal_Resume.pdf"
                className="btn-secondary"
              >
                <Download strokeWidth={1.6} aria-hidden="true" />
                Download CV
              </a>
            </div>

            <ul className="enter mt-8 flex flex-wrap gap-2" style={delay(290)} aria-label="Profiles">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                const external = social.href.startsWith("http");
                return (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="btn-icon"
                      aria-label={social.name}
                      title={social.name}
                    >
                      <Icon strokeWidth={1.6} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Portrait */}
          <div className="min-w-0 lg:col-span-5">
            <div
              className="enter-unveil relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-[6px] bg-secondary sm:max-w-[420px] lg:max-w-none"
              style={delay(60)}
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
