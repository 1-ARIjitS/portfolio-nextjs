import Image from "next/image";
import {
  ArrowUpRight,
  Award,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import ContactForm from "@/components/sections/ContactForm";

const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: "arijit.samal@revolut.com",
    href: "mailto:arijit.samal@revolut.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+971 50 557 3150",
    href: "tel:+971505573150",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Dubai, UAE",
    href: "https://maps.google.com?q=Dubai,UAE",
  },
];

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
];

export default function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section bg-card pb-0 lg:pb-0">
      <div className="wrap">
        <SectionHeader
          id="contact-title"
          title="Get In Touch"
          lede="Have a project in mind or want to collaborate? I'd love to hear from you"
        />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Contact information: same card, same height as the form */}
          <div className="flex h-full flex-col rounded-[14px] border border-border bg-background p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <h3 className="display-sm text-foreground">Contact Information</h3>

            <ul className="mt-6 divide-y divide-border border-y border-border">
              {contactInfo.map((contact) => {
                const Icon = contact.icon;
                const external = contact.href.startsWith("http");
                return (
                  <li key={contact.label}>
                    <a
                      href={contact.href}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="group grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 py-4"
                    >
                      <Icon className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.6} aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm text-muted-foreground">{contact.label}</span>
                        <span className="figure mt-0.5 block truncate text-[1.0625rem] text-foreground">
                          {contact.value}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-muted-foreground transition-transform duration-200 ease-crisp group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 border-t border-border pt-8 lg:mt-auto">
            <h4 className="label">Connect with me</h4>
            <ul className="mt-3 flex gap-2" aria-label="Profiles">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <li key={social.name}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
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
          </div>

          {/* Form */}
          <div className="flex h-full flex-col rounded-[14px] border border-border bg-background p-6 sm:p-8 lg:col-span-7 lg:p-10">
            <h3 className="display-sm text-foreground">Send me a message</h3>
            <div className="mt-6 flex flex-1 flex-col">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>

      {/* Closing band over the Madrid panorama */}
      <div className="relative mt-24 overflow-hidden lg:mt-32">
        <Image
          src="/images/arijit_madrid.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[70%_35%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, hsl(var(--band-ink) / 0.92) 0%, hsl(var(--band-ink) / 0.78) 42%, hsl(var(--band-ink) / 0.25) 75%, hsl(var(--band-ink) / 0.1) 100%)",
          }}
        />
        <div className="wrap relative py-24 lg:py-32">
          <div className="max-w-[36rem] text-[hsl(var(--band-paper))] reveal">
            <h3 className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,4.6vw,3.75rem)] font-normal leading-[1.02] tracking-[-0.025em]">
              Ready to work together?
            </h3>
            <p className="mt-6 text-[1.0625rem] leading-[1.7] text-[hsl(var(--band-paper)/0.78)]">
              I&apos;m always interested in hearing about new opportunities, innovative projects,
              and ways to contribute to cutting-edge research in AI and ML.
            </p>
            <a
              href="mailto:arijit.samal@revolut.com"
              className="mt-9 inline-flex h-[46px] items-center gap-2 rounded-full bg-[hsl(var(--band-paper))] px-6 text-[0.9375rem] font-medium text-[hsl(var(--band-ink))] transition-[transform,box-shadow] duration-200 ease-crisp hover:-translate-y-px hover:shadow-[0_14px_30px_-14px_hsl(var(--band-ink)/0.9)] active:translate-y-0 active:scale-[0.98]"
            >
              <Mail className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              Let&apos;s Talk
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
