/** Drawn as one set: every mark solid, on the same 24 px grid, at the same visual weight. */
export const profiles = [
  {
    name: "GitHub",
    href: "https://github.com/1-ARIjitS",
    path: "M12 .7a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.55v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.18-3.09-.11-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.81 1.18 1.83 1.18 3.09 0 4.42-2.7 5.39-5.27 5.67.42.36.78 1.06.78 2.14v3.02c0 .3.2.66.79.55A11.5 11.5 0 0 0 12 .7Z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/arijit-samal1",
    path: "M6.94 21H2.7V8.35h4.24V21ZM4.82 6.62a2.46 2.46 0 1 1 0-4.92 2.46 2.46 0 0 1 0 4.92ZM21.5 21h-4.23v-6.15c0-1.47-.03-3.36-2.05-3.36-2.05 0-2.36 1.6-2.36 3.25V21H8.64V8.35h4.05v1.73h.06c.57-1.07 1.94-2.2 4-2.2 4.28 0 5.07 2.82 5.07 6.48V21H21.5Z",
  },
  {
    name: "Google Scholar",
    href: "https://scholar.google.com/citations?user=ePzEMRMAAAAJ&hl=en&authuser=1",
    path: "M12 1.6.9 9.05 5.4 12.1a7.3 7.3 0 0 1 13.2 0l2.35-1.6v6.3h1.7V9.32L23.1 9 12 1.6ZM12 10.6a5.9 5.9 0 1 0 0 11.8 5.9 5.9 0 0 0 0-11.8Z",
  },
  {
    name: "Devpost",
    href: "https://devpost.com/arijits19",
    path: "M6.3 2.1.6 12l5.7 9.9h11.4L23.4 12 17.7 2.1H6.3Zm2 4.35h3.62c3.36 0 5.75 1.6 5.75 5.55 0 4.1-2.94 5.55-5.88 5.55H8.3V6.45Zm2.5 2.3v6.5h1.04c2.36 0 3.32-1.3 3.32-3.26 0-2.14-1-3.24-3.2-3.24H10.8Z",
  },
  {
    name: "Email",
    href: "mailto:arijit.samal@revolut.com",
    path: "M2.6 4.6h18.8c.55 0 1 .45 1 1v.75L12 13.2 1.6 6.35V5.6c0-.55.45-1 1-1ZM1.6 8.75 12 15.6l10.4-6.85v9.65c0 .55-.45 1-1 1H2.6c-.55 0-1-.45-1-1V8.75Z",
  },
];

/** Where else to find Arijit: the same five marks at the top of the site and at its foot. */
export default function ProfileLinks() {
  return (
    <ul className="profiles">
      {profiles.map(({ name, href, path }) => {
        const external = href.startsWith("http");
        return (
          <li key={name}>
            <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} aria-label={name} title={name}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d={path} />
              </svg>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
