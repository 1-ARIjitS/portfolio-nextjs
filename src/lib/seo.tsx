import { profiles } from "@/components/ProfileLinks";
import photos from "@/lib/photos.json";
import { experience } from "@/lib/portfolio";

export const SITE_URL = "https://arijitportfolio-sigma.vercel.app";

/** Who the site is about, for search engines. Like all structured data here, it only repeats what a page shows. */
export const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Arijit Samal",
  url: SITE_URL,
  image: `${SITE_URL}/images/photos/${photos.portrait.file}.webp`,
  jobTitle: experience[0].position,
  worksFor: { "@type": "Organization", name: experience[0].company },
  sameAs: profiles.map(({ href }) => href).filter((href) => href.startsWith("http")),
};

/** The way from the home page to this one, as search results print it above a title. */
export const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Arijit Samal", ""], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE_URL + path,
  })),
});

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
