"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowUpRight, ChevronDown, FileText, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SectionHeader from "@/components/ui/SectionHeader";
import { TechChip } from "@/lib/tech-icons";
import { withFigures } from "@/lib/figures";
import { T_BASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const publicationsData = [
  {
    id: "thermal-vision",
    title:
      "Thermal Vision: Pioneering Non-Invasive Temperature Tracking in Congested Spaces",
    authors: ["Arijit Samal", "Haroon R. Lone"],
    journal: "Elsevier ScienceDirect Smart Health Journal",
    period: "December 2022 – August 2023",
    publishedDate: "Published 2024",
    link: "https://www.sciencedirect.com/science/article/pii/S2352648325000376?via%3Dihub",
    technologies: [
      "Python",
      "OpenCV",
      "TensorFlow",
      "Keras",
      "PyTorch",
      "Scikit-learn",
      "YOLO",
      "IoT",
    ],
    type: "Research Paper",
    status: "Published",
    description:
      "Co-authored paper as part of Bachelor's thesis, developing real-time temperature tracking in crowded environments using edge devices.",
    achievements: [
      "Developed and deployed a real-time temperature tracking system in dense environments using edge devices",
      "Achieved 94% thermal face detection accuracy and R2 score of 0.96 in real-time temperature estimation",
    ],
    abstract: `Non-invasive temperature monitoring of individuals plays a crucial role in identifying and isolating symptomatic individuals. Temperature monitoring becomes particularly vital in settings characterized by close human proximity, often referred to as dense settings. However, existing research on non-invasive temperature estimation using thermal cameras has predominantly focused on sparse settings. Unfortunately, the risk of disease transmission is significantly higher in dense settings like movie theaters or classrooms. Consequently, there is an urgent need to develop robust temperature estimation methods tailored explicitly for dense settings.

Our study proposes a non-invasive temperature estimation system that combines a thermal camera with an edge device. Our system employs YOLO models for face detection and utilizes a regression framework for temperature estimation. We evaluated the system on a diverse dataset collected in dense and sparse settings. Our proposed face detection model achieves an impressive mAP score of over 94 in both in-dataset and cross-dataset evaluations. Furthermore, the regression framework demonstrates remarkable performance with a mean square error of 0.18 °C and an impressive R² score of 0.96. Our experiments' results highlight the developed system's effectiveness, positioning it as a promising solution for continuous temperature monitoring in real-world applications. With this paper, we release our dataset and programming code publicly.`,
  },
];

export default function PublicationsSection() {
  const [expandedPublication, setExpandedPublication] = useState<string | null>(null);

  const toggleExpansion = (publicationId: string) => {
    setExpandedPublication(expandedPublication === publicationId ? null : publicationId);
  };

  return (
    <section id="publications" aria-labelledby="publications-title" className="section bg-card">
      <div className="wrap">
        <SectionHeader
          id="publications-title"
          title="Research Publications"
          lede="Contributing to the scientific community through peer-reviewed research"
        />

        {publicationsData.map((publication) => {
          const isExpanded = expandedPublication === publication.id;
          const panelId = `${publication.id}-details`;
          return (
            <article key={publication.id} className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Meta */}
              <aside className="lg:col-span-4">
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex h-7 items-center rounded-full bg-success/10 px-3 text-[0.8125rem] font-medium text-success">
                    {publication.status}
                  </span>
                  <span className="inline-flex h-7 items-center rounded-full border border-border px-3 text-[0.8125rem] text-muted-foreground">
                    {publication.type}
                  </span>
                </div>
                <dl className="mt-6 divide-y divide-border border-y border-border text-[0.9375rem]">
                  <div className="py-3.5">
                    <dt className="sr-only">Period</dt>
                    <dd className="figure text-foreground/85">{publication.period}</dd>
                  </div>
                  <div className="flex gap-3 py-3.5">
                    <dt className="pt-0.5">
                      <FileText className="h-4 w-4 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                      <span className="sr-only">Journal</span>
                    </dt>
                    <dd className="text-foreground/85">{publication.journal}</dd>
                  </div>
                  <div className="flex gap-3 py-3.5">
                    <dt className="pt-0.5">
                      <Users className="h-4 w-4 text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                      <span className="sr-only">Authors</span>
                    </dt>
                    <dd className="text-foreground/85">{publication.authors.join(", ")}</dd>
                  </div>
                </dl>
              </aside>

              {/* Paper */}
              <div className="lg:col-span-8">
                <h3 className="display-md text-foreground">{publication.title}</h3>
                <p className="mt-6 max-w-prose text-[1.0625rem] leading-[1.7] text-foreground/80">
                  {publication.description}
                </p>

                <h4 className="label mt-9">Technologies Used</h4>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {publication.technologies.map((tech) => (
                    <li key={tech}>
                      <TechChip name={tech} />
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-wrap gap-3">
                  <a
                    href={publication.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    View Publication
                    <ArrowUpRight strokeWidth={1.6} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleExpansion(publication.id)}
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    className="btn-secondary"
                  >
                    {isExpanded ? "Hide Details" : "Show Details"}
                    <ChevronDown
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className={cn("transition-transform duration-200 ease-crisp", isExpanded && "rotate-180")}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <m.div
                      id={panelId}
                      key="details"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={T_BASE}
                      className="mt-10 border-t border-border pt-8"
                    >
                      <Tabs defaultValue="achievements" className="w-full">
                        <TabsList className="mb-6">
                          <TabsTrigger value="achievements">Key Achievements</TabsTrigger>
                          <TabsTrigger value="abstract">Abstract</TabsTrigger>
                        </TabsList>

                        <TabsContent value="achievements">
                          <ul className="divide-y divide-border border-y border-border">
                            {publication.achievements.map((achievement, idx) => (
                              <li
                                key={idx}
                                className="grid grid-cols-[20px_minmax(0,1fr)] gap-3 py-3.5 text-[1rem] leading-relaxed text-foreground/75"
                              >
                                <span aria-hidden="true" className="mt-[0.62em] ml-1 h-1.5 w-1.5 rounded-full bg-foreground/45" />
                                <span>{withFigures(achievement)}</span>
                              </li>
                            ))}
                          </ul>
                        </TabsContent>

                        <TabsContent value="abstract">
                          <p className="max-w-prose whitespace-pre-line font-[family-name:var(--font-display)] text-[1.1875rem] leading-[1.65] text-foreground/85">
                            {publication.abstract}
                          </p>
                        </TabsContent>
                      </Tabs>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
