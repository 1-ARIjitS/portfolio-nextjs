import type { Metadata } from "next";
import { ArrowUpRight, Award, Plus } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import Moments from "@/components/Moments";
import Photo from "@/components/Photo";
import ProfileLinks from "@/components/ProfileLinks";
import Row, { Logo } from "@/components/Row";
import Section from "@/components/Section";
import logos from "@/lib/logos.json";
import { experience, projects, type Entry } from "@/lib/portfolio";
import { JsonLd, person, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The portrait at 20 px, inlined, so its frame is never empty while the photo arrives. */
const PREVIEW =
  "data:image/webp;base64,UklGRuwAAABXRUJQVlA4IOAAAABwBQCdASoUABsAPu1iq1AppSOisBgIATAdiWYArCEgIMoLuPWHJUhaIcqtAY3ZxqqJvu4AAP3djrRLfS8F1/GCw9kMio/jB270r9ldiX9KfKuoo0Y+wmYFtjd4jNL/k4TQPRfp+LNbreh21yvc8Iy/3hiCYIBApDqnYyic9fyQdrtssur+X0yB8c0KpADDXD3YOVrmq6AhAd3DmFINi+DumB6kGZbWIPCC90t/ZfgZG3Vl7BjpQ+f2lRKvTf0kW7SSKaci1pKOLdB7Ipdu3Qx9PwDSJozn5bEzTzexnigAAA==";

const EMAIL = "arijit.samal@revolut.com";

const contact = [
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { label: "Phone", value: "+971 50 557 3150", href: "tel:+971505573150" },
  { label: "Location", value: "Dubai, UAE", href: "https://maps.google.com?q=Dubai,UAE" },
];

const publication: Entry & { authors: string } = {
  title: "Thermal Vision: Pioneering Non-Invasive Temperature Tracking in Congested Spaces",
  period: "Published 2024",
  authors: "Arijit Samal, Haroon R. Lone",
  description: "Elsevier ScienceDirect Smart Health Journal",
  more: "Co-authored paper as part of Bachelor's thesis, developing real-time temperature tracking in crowded environments using edge devices.",
  achievements: [
    "Developed and deployed a real-time temperature tracking system in dense environments using edge devices",
    "Achieved 94% thermal face detection accuracy and R2 score of 0.96 in real-time temperature estimation",
  ],
  technologies: ["Python", "OpenCV", "TensorFlow", "Keras", "PyTorch", "Scikit-learn", "YOLO", "IoT"],
  links: [
    {
      label: "View Publication",
      href: "https://www.sciencedirect.com/science/article/pii/S2352648325000376?via%3Dihub",
    },
  ],
};

const semesters = [
  {
    when: "Semester 1",
    university: "Université libre de Bruxelles (ULB)",
    location: "Brussels, Belgium",
    degree: "MS in Computer Science",
    logo: logos.ulb,
  },
  {
    when: "Semester 2",
    university: "Universitat Politècnica de Catalunya (UPC)",
    location: "Barcelona, Spain",
    degree: "MS in BDMA",
    logo: logos.upc,
  },
  {
    when: "Semester 3 and Semester 4",
    university: "CentraleSupélec (CS), Université Paris-Saclay",
    location: "Paris, France",
    degree: "MS in Data Science and AI",
    logo: logos.centralesupelec,
  },
];

const BACHELOR = "Indian Institute of Science Education and Research (IISER), Bhopal";

const degree = [
  "Bachelors in Electrical Engineering and Computer Science (EECS)",
  "Minor in Data Science and Engineering (DSE)",
  "G.P.A.: 9.57 / 10.00",
];

/** What opens under an entry */
function More({ entry }: { entry: Omit<Entry, "title"> }) {
  return (
    <div className="more">
      {entry.more && <p>{entry.more}</p>}
      <ul>
        {entry.achievements.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {entry.technologies && <p className="small">{entry.technologies.join(", ")}</p>}
    </div>
  );
}

function Links({ links, title }: { links: Entry["links"]; title: string }) {
  return (
    links && (
      <p className="links">
        {links.map(({ label, href }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="link">
            {label}
            <ArrowUpRight strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">: {title}</span>
          </a>
        ))}
      </p>
    )
  );
}

const plus = <Plus className="plus" strokeWidth={1.25} aria-hidden="true" />;

export default function Home() {
  return (
    <>
      <JsonLd
        graph={[
          { "@type": "WebSite", name: person.name, url: SITE_URL },
          {
            "@type": "ProfilePage",
            url: SITE_URL,
            mainEntity: {
              ...person,
              alumniOf: [BACHELOR, ...semesters.map(({ university }) => university)].map((name) => ({
                "@type": "CollegeOrUniversity",
                name,
              })),
              knowsAbout: ["Big data", "Machine learning", "Deep learning", "Generative AI", "AI agents"],
            },
          },
        ]}
      />
      <section id="home" aria-labelledby="name" className="cover">
        <h1 id="name" className="cover-name">
          Arijit Samal
        </h1>
        <div className="cover-intro">
          <p id="about">
            Result driven data scientist with expertise in big data, machine learning, deep learning, Gen AI, and agents.
            Proficient in Python, PyTorch, and LLMs with a strong background in developing data driven solutions across
            various domains.
          </p>
          <ProfileLinks />
        </div>
        <div className="photo cover-photo" style={{ backgroundImage: `url(${PREVIEW})` }}>
          <Photo name="portrait" alt="Arijit Samal in Madeira" priority sizes="(min-width: 1024px) 41vw, (min-width: 640px) 42vw, 92vw" />
        </div>
      </section>

      <Section id="education" title="Education">
        <Row
          logo={logos.bdma}
          aside={
            <p>
              Master&apos;s Degree
              <br />
              2023 – 2025
            </p>
          }
        >
          <h3 className="heading-xl">Erasmus Mundus Masters in Big Data Management and Analytics (BDMA)</h3>
          <ol className="route">
            {semesters.map(({ when, university, location, degree, logo }) => (
              <li key={when}>
                <Logo src={logo} />
                <div>
                  <p className="small">{when}</p>
                  <h4 className="mt-1 text-lg font-medium leading-snug">{university}</h4>
                  <p className="mt-1.5 text-muted-foreground">{degree}</p>
                  <p className="text-muted-foreground">{location}</p>
                </div>
              </li>
            ))}
          </ol>
        </Row>
        <Row
          logo={logos.iiserb}
          aside={
            <p>
              Bachelor&apos;s Degree
              <br />
              2019 – 2023
              <br />
              Bhopal, India
            </p>
          }
        >
          <h3 className="heading-xl">{BACHELOR}</h3>
          <ul className="mt-5 grid gap-x-7 gap-y-2 text-lg leading-snug text-muted-foreground md:grid-cols-3">
            {degree.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Row>
      </Section>

      <Section id="experience" title="Experience">
        {experience.map(({ company, position, location, logo, ...role }) => (
          <Row
            key={company}
            logo={logo}
            aside={
              <p>
                {role.period}
                <br />
                {location}
              </p>
            }
          >
            <details className="entry">
              <summary>
                <span>
                  <h3 className="heading">{position}</h3>
                  <span className="mt-1.5 block font-medium leading-snug">{company}</span>
                </span>
                {plus}
                <span className="entry-text">{role.description}</span>
              </summary>
              <More entry={role} />
            </details>
            <Links links={role.links} title={`${position}, ${company}`} />
          </Row>
        ))}
      </Section>

      <Section id="publications" title="Publications">
        <Row
          aside={
            <p>
              {publication.period}
              <br />
              {publication.authors}
              <br />
              {publication.description}
            </p>
          }
        >
          <details className="entry entry-long">
            <summary>
              <h3 className="heading-xl">{publication.title}</h3>
              {plus}
            </summary>
            <More entry={publication} />
          </details>
          <Links links={publication.links} title={publication.title} />
        </Row>
      </Section>

      <Section id="projects" title="Projects">
        <div className="cards">
          {projects.map(({ type, award, ...project }) => (
            <article key={project.title} className="card">
              <p className="small flex justify-between gap-4">
                <span>{project.period}</span>
                <span>{type}</span>
              </p>
              <details className="entry entry-long mt-6 lg:mt-9">
                <summary>
                  <h3 className="heading-xl">{project.title}</h3>
                  {plus}
                  {award && (
                    <span className="col-span-2 flex items-center gap-2 font-medium">
                      <Award className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.5} aria-hidden="true" />
                      {award}
                    </span>
                  )}
                  <span className="entry-text">{project.description}</span>
                </summary>
                <More entry={project} />
              </details>
              <Links links={project.links} title={project.title} />
            </article>
          ))}
        </div>
      </Section>

      <Moments />

      <Section id="contact" title="Contact">
        <div className="cards contact">
          <ul>
            {contact.map(({ label, value, href }) => (
              <li key={label} className="card">
                <p className="small">{label}</p>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="heading cover-link"
                >
                  {value}
                </a>
              </li>
            ))}
          </ul>
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
