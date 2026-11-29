"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { m } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import { TechChip } from "@/lib/tech-icons";
import { withFigures } from "@/lib/figures";
import { T_BASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Role {
  id: string;
  /** the company's or lab's own mark, shown on a white plate */
  logo: string;
  /** a wordmark wider than tall */
  logoWide?: boolean;
  /** the brand's own colour, used for one hairline and the team tags */
  brand: string;
  company: string;
  position?: string;
  period: string;
  location: string;
  type: string;
  link?: string;
  description: string;
  technologies?: string[];
  achievements: string[];
}

const experienceData: Role[] = [
  {
    id: "revolut",
    logo: "/logos/revolut.svg",
    brand: "#0075EB",
    company: "Revolut",
    position: "Data Scientist",
    period: "2026 – Present",
    location: "Dubai, UAE",
    type: "Fintech",
    description:
      "Working across Revolut's teams, from Card Payments and Revolut Business to LTV and FinCrime, building models, automation and AI agents.",
    achievements: [
      "Card Payments: Created recovery propensity models for deferred authorization payments",
      "Revolut Business: Automated the delivery of critical errors in the ETL pipelines to users, for quick and easy fixes",
      "LTV: Built an agent for health status, failure and delay analysis of the LTV DAGs",
      "FinCrime: Developed a voice chatbot for fraud detection and account protection for Revolut Business customers",
    ],
  },
  {
    id: "cfm",
    logo: "/logos/cfm.svg",
    logoWide: true,
    brand: "#4D87A0",
    company: "Capital Fund Management (CFM)",
    position: "Data Scientist",
    period: "March 2025 – February 2026",
    location: "Paris, Ile de France, France",
    type: "Hedge Fund",
    link: "https://drive.google.com/drive/folders/1mUPAEHbxKvdkxgp87eiV67TQ2tfahEme?usp=drive_link",
    description:
      "Building a multi-agent system to fix alerts in the data equity referential pipeline of CFM which is an essential part of the intraday trading workflows.",
    technologies: [
      "Python",
      "OracleDB",
      "LangChain",
      "LangGraph",
      "Google ADK",
      "FastAPI",
      "Streamlit",
    ],
    achievements: [
      "Built a multi-agent system to auto resolve data pipeline alerts for the Data Referential Equity team (Paper Published at AAMAS 2026)",
      "Engineered an ensemble RAG pipeline (Graph RAG, RAPTOR, hybrid search, reranking, Agentic RAG)",
      "Created autonomous coding agents using ReWOO, LLMCompiler, and LATS planners",
      "Implemented an agentic swarm orchestration with dynamic handoffs between agents",
      "Achieved 97% RAG accuracy and 94% agent performance on production CFM alerts",
      "Reduced mean time to resolution from 60 min to 2 min (fast) / 5 min (normal), cutting handling time by 92%",
    ],
  },
  {
    id: "mobilitydb",
    logo: "/logos/mobilitydb.png",
    brand: "#4C8BCB",
    company: "MobilityDB",
    position: "Open Source Developer",
    period: "July – September 2024",
    location: "Brussels, Belgium",
    type: "Open Source",
    link: "https://github.com/MobilityDB/JMEOS",
    description:
      "Improved JMEOS, Java binding for the MEOS spatiotemporal library, contributing significantly to the open-source geospatial database ecosystem.",
    technologies: ["C", "Java", "FFI", "CI/CD", "GitHub Actions", "Python"],
    achievements: [
      "Contributed 30K+ lines of code to JMEOS and MobilityDB repositories",
      "Boosted testing coverage by 70% using JUnit for MEOS data types",
      "Automated documentation deployment using GitHub Pages, streamlining API visibility for 500+ users",
      "Built CI/CD pipelines with GitHub Actions, cutting build and integration times by 30%",
    ],
  },
  {
    id: "htl",
    logo: "/logos/unb.png",
    logoWide: true,
    brand: "#D62B26",
    company: "Health Technologies Lab (HTL), IBME, University of New Brunswick (UNB)",
    position: "Deep Learning Researcher",
    period: "May – October 2023",
    location: "Fredericton, Canada",
    type: "Research",
    link: "https://www.swaggermagazine.com/technology/university-of-new-brunswick-team-is-developing-a-first-of-its-kind-security-system-that-uses-footsteps-to-verify-people-are-who-they-say-they-are/",
    description:
      "Worked on Translating Foot Pressure Maps to 3D Human Poses, developing innovative biometric identification systems using advanced machine learning techniques.",
    technologies: [
      "PyTorch",
      "Python",
      "Mediapipe",
      "TensorFlow",
      "Keras",
      "OpenCV",
      "MATLAB",
    ],
    achievements: [
      "Captured foot pressure maps using 100Hz tiles; mapped to 3D poses with 33 keypoints",
      "Used video from 8 cameras as supervision; developed Encoder-Decoder, CRNN, and CNN+LSTM models",
      "Evaluated models using MPJPE and MSE, enabling non-invasive person identification with 95% accuracy",
      "Pioneered novel approach to biometric authentication using gait analysis",
    ],
  },
];

/** "Team: what was built" → the team set in full ink, the rest as written. */
function Point({ text, brand }: { text: string; brand: string }) {
  const m = text.match(/^([A-Z][A-Za-z ]{1,24}): (.+)$/);
  if (!m) return <>{withFigures(text)}</>;
  return (
    <>
      <span
        className="mb-1.5 inline-flex h-6 items-center rounded-full border px-2.5 text-[0.75rem] font-medium text-foreground"
        style={{ borderColor: `${brand}66`, background: `${brand}14` }}
      >
        {m[1]}
      </span>
      <span className="block">{withFigures(m[2])}</span>
    </>
  );
}

/** The mark on a white plate, sized for square marks or wordmarks. */
function LogoPlate({ role, size }: { role: Role; size: "sm" | "lg" }) {
  const box =
    size === "sm"
      ? "h-12 w-12"
      : role.logoWide
        ? "h-16 w-[132px]"
        : "h-16 w-16";
  return (
    <span className={cn("logo-plate block flex-shrink-0", box)}>
      <Image
        src={role.logo}
        alt={`${role.company} logo`}
        fill
        sizes={size === "sm" ? "48px" : "132px"}
        className={cn("object-contain", size === "sm" ? "p-1.5" : "p-2.5")}
      />
    </span>
  );
}

export default function ExperienceSection() {
  const [activeId, setActiveId] = useState(experienceData[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = experienceData.find((e) => e.id === activeId) ?? experienceData[0];

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const n = experienceData.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    setActiveId(experienceData[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="experience" aria-labelledby="experience-title" className="section">
      <div className="wrap">
        <SectionHeader
          id="experience-title"
          title="Professional Experience"
          lede="Building impactful solutions across data science, AI, and open-source development"
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Role list */}
          <div
            role="tablist"
            aria-label="Roles"
            aria-orientation="vertical"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar lg:sticky lg:top-[calc(var(--nav-h)+32px)] lg:col-span-4 lg:mx-0 lg:flex-col lg:gap-0 lg:self-start lg:overflow-visible lg:border-l lg:border-border lg:px-0"
          >
            {experienceData.map((exp, i) => {
              const selected = exp.id === activeId;
              return (
                <button
                  key={exp.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${exp.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${exp.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(exp.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={cn(
                    "group relative min-w-[240px] flex-shrink-0 rounded-[var(--radius)] border px-5 py-4 text-left transition-colors duration-200 lg:min-w-0 lg:rounded-none lg:border-0 lg:py-6 lg:pl-7",
                    selected
                      ? "border-foreground bg-card lg:bg-transparent"
                      : "border-border hover:bg-card lg:hover:bg-transparent"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -left-px top-0 hidden h-full w-[2px] origin-top transition-transform duration-300 ease-crisp lg:block",
                      selected ? "scale-y-100" : "scale-y-0"
                    )}
                    style={{ background: exp.brand }}
                  />
                  <span className="flex items-start gap-4">
                  <span
                    className={cn(
                      "block flex-shrink-0 transition-[opacity,filter] duration-200",
                      selected ? "opacity-100" : "opacity-60 grayscale group-hover:opacity-100 group-hover:grayscale-0"
                    )}
                  >
                    <LogoPlate role={exp} size="sm" />
                  </span>
                  <span className="min-w-0">
                  <span className="figure block text-[0.8125rem] text-muted-foreground">{exp.period}</span>
                  <span
                    className={cn(
                      "mt-1 block font-[family-name:var(--font-display)] text-[1.375rem] leading-[1.15] transition-colors duration-200 lg:text-[1.5rem]",
                      selected ? "text-foreground" : "text-foreground/55 group-hover:text-foreground/85"
                    )}
                  >
                    {exp.company}
                  </span>
                  {exp.position && (
                    <span
                      className={cn(
                        "mt-1 block text-[0.875rem]",
                        selected ? "text-primary" : "text-muted-foreground"
                      )}
                    >
                      {exp.position}
                    </span>
                  )}
                  {exp.period.endsWith("Present") && (
                    <span className="mt-1 block text-[0.875rem] text-muted-foreground">{exp.location}</span>
                  )}
                  </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Role panel */}
          <div className="min-w-0 lg:col-span-8">
              <m.article
                key={active.id}
                id={`panel-${active.id}`}
                role="tabpanel"
                aria-labelledby={`tab-${active.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={T_BASE}
                className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10"
              >
                {/* the brand's colour, once, as a hairline across the top */}
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px]" style={{ background: active.brand }} />
                {/* the mark, very large and very faint, as a watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-8 h-64 w-64 opacity-[0.045] grayscale dark:invert"
                >
                  <Image src={active.logo} alt="" fill sizes="256px" className="object-contain" />
                </span>

                <div className="relative flex items-center gap-5">
                  <LogoPlate role={active} size="lg" />
                  <div className="min-w-0">
                    <h3 className="display-md text-foreground">{active.company}</h3>
                    {active.position && (
                      <p className="mt-1 text-[1.0625rem] font-medium" style={{ color: active.brand }}>
                        {active.position}
                      </p>
                    )}
                  </div>
                </div>

                <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.875rem] text-muted-foreground">
                  <span className="inline-flex h-7 items-center rounded-full border border-border px-3 text-foreground">
                    {active.type}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    {active.location}
                  </span>
                  <span className="figure">{active.period}</span>
                </div>

                <p className="relative mt-6 max-w-prose text-[1.0625rem] leading-[1.75] text-foreground/80">
                  {active.description}
                </p>

                <h4 className="label mt-10">Key Achievements</h4>
                <ul className="mt-4 space-y-3">
                  {active.achievements.map((achievement) => (
                    <li
                      key={achievement}
                      className="grid grid-cols-[8px_minmax(0,1fr)] items-start gap-3 text-[0.9875rem] leading-relaxed text-foreground/75"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.72em] h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: active.brand }}
                      />
                      <span>
                        <Point text={achievement} brand={active.brand} />
                      </span>
                    </li>
                  ))}
                </ul>

                {active.technologies && active.technologies.length > 0 && (
                  <>
                    <h4 className="label mt-10">Technologies</h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {active.technologies.map((tech) => (
                        <li key={tech}>
                          <TechChip name={tech} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {active.link && (
                  <a
                    href={active.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary mt-10"
                  >
                    Project Link
                    <ArrowUpRight strokeWidth={1.6} aria-hidden="true" />
                  </a>
                )}
              </m.article>
          </div>
        </div>
      </div>
    </section>
  );
}
