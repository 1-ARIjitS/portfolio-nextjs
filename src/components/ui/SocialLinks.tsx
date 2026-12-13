import { Award, Github, GraduationCap, Linkedin, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

/* The profiles as round line-icon buttons; used in the hero, Contact and the footer. */
const profiles = [
  { name: "GitHub", href: "https://github.com/1-ARIjitS", icon: Github },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/arijit-samal1", icon: Linkedin },
  {
    name: "Google Scholar",
    href: "https://scholar.google.com/citations?user=ePzEMRMAAAAJ&hl=en&authuser=1",
    icon: GraduationCap,
  },
  { name: "Devpost", href: "https://devpost.com/arijits19", icon: Award },
  { name: "Email", href: "mailto:arijit.samal@revolut.com", icon: Mail },
];

interface SocialLinksProps {
  /** Contact lists the address on its own, so it leaves the email button out */
  email?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function SocialLinks({ email = true, className, style }: SocialLinksProps) {
  return (
    <ul className={cn("flex flex-wrap gap-2.5", className)} style={style} aria-label="Profiles">
      {profiles
        .filter((p) => email || p.name !== "Email")
        .map((p) => {
          const Icon = p.icon;
          const external = p.href.startsWith("http");
          return (
            <li key={p.name}>
              <a
                href={p.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="social-link"
                aria-label={p.name}
                title={p.name}
              >
                <Icon strokeWidth={1.9} aria-hidden="true" />
              </a>
            </li>
          );
        })}
    </ul>
  );
}
