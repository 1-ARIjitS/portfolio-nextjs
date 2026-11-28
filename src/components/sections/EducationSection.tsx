import Image from "next/image";
import SectionHeader from "@/components/ui/SectionHeader";

const educationData = [
  {
    id: "bdma",
    title: "Erasmus Mundus Masters in Big Data Management and Analytics (BDMA)",
    period: "2023 – 2025",
    type: "Master's Degree",
    logo: "/images/bdma-logo.png",
    semesters: [
      {
        semester: "Semester 1",
        university: "Université libre de Bruxelles (ULB)",
        location: "Brussels, Belgium",
        degree: "MS in Computer Science",
        logo: "/logos/ulb_logo.svg",
      },
      {
        semester: "Semester 2",
        university: "Universitat Politècnica de Catalunya (UPC)",
        location: "Barcelona, Spain",
        degree: "MS in BDMA",
        logo: "/logos/upc_logo.png",
      },
      {
        semester: "Semester 3 and Semester 4",
        university: "CentraleSupélec (CS), Université Paris-Saclay",
        location: "Paris, France",
        degree: "MS in Data Science and AI",
        logo: "/logos/cs_logo.png",
      },
    ],
  },
  {
    id: "iiser",
    title: "Indian Institute of Science Education and Research (IISER), Bhopal",
    period: "2019 – 2023",
    location: "Bhopal, India",
    type: "Bachelor's Degree",
    logo: "/images/iiserb-logo.png",
    achievements: [
      "Bachelors in Electrical Engineering and Computer Science (EECS)",
      "Minor in Data Science and Engineering (DSE)",
      "G.P.A.: 9.57 / 10.00",
    ],
  },
];

export default function EducationSection() {
  return (
    <section id="education" aria-labelledby="education-title" className="section bg-card">
      <div className="wrap">
        <SectionHeader
          id="education-title"
          title="Education"
          lede="Academic journey across Europe and India in Data Science and Engineering"
        />

        <div className="divide-y divide-border border-b border-border">
          {educationData.map((education) => (
            <article
              key={education.id}
              className="grid gap-10 py-12 first:pt-0 lg:grid-cols-12 lg:gap-12 lg:py-16"
            >
              {/* Degree */}
              <div className="lg:col-span-4">
                <div className="logo-plate h-[72px] w-[72px]">
                  <Image
                    src={education.logo}
                    alt={`${education.title} logo`}
                    fill
                    sizes="72px"
                    className="object-contain p-2"
                  />
                </div>
                <p className="label mt-6">{education.type}</p>
                <h3 className="display-sm mt-2 text-foreground">{education.title}</h3>
                <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] text-muted-foreground">
                  <span className="figure">{education.period}</span>
                  {education.location && <span>{education.location}</span>}
                </p>
              </div>

              {/* Route of semesters */}
              {education.semesters && (
                <ol className="relative grid gap-10 pl-8 md:grid-cols-3 md:gap-8 md:pl-0 md:pt-10 lg:col-span-8">
                  {/* the route: vertical on phones, horizontal from md; drawn by scroll */}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2 left-[7px] top-2 w-px bg-foreground/20 md:hidden"
                  />
                  <span
                    aria-hidden="true"
                    className="reveal-rule absolute left-0 right-0 top-[7px] hidden h-px bg-foreground/25 md:block"
                  />
                  {education.semesters.map((semester) => (
                    <li key={semester.semester} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-8 top-1 h-[15px] w-[15px] rounded-full border border-foreground/40 bg-card md:-top-10 md:left-0"
                      >
                        <span className="absolute inset-[4px] rounded-full bg-primary" />
                      </span>
                      <p className="label figure">{semester.semester}</p>
                      <div className="logo-plate mt-4 h-14 w-14">
                        <Image
                          src={semester.logo}
                          alt={`${semester.university} logo`}
                          fill
                          sizes="56px"
                          className="object-contain p-1.5"
                        />
                      </div>
                      <h4 className="title-sm mt-4 text-foreground">{semester.university}</h4>
                      <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">
                        {semester.location}
                      </p>
                      <p className="mt-3 text-[0.9375rem] font-medium text-foreground">
                        {semester.degree}
                      </p>
                    </li>
                  ))}
                </ol>
              )}

              {/* Achievements */}
              {education.achievements && (
                <ul className="divide-y divide-border border-y border-border lg:col-span-8 lg:self-end">
                  {education.achievements.map((achievement) => (
                    <li
                      key={achievement}
                      className="figure py-4 text-[1.0625rem] text-foreground/85 lg:text-[1.125rem]"
                    >
                      {achievement}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
