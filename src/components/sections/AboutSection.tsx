import { Download } from "lucide-react";
import SectionHeader from "@/components/ui/SectionHeader";
import SkillGraph from "@/components/sections/SkillGraph";
import ReadingHighlight from "@/components/ui/ReadingHighlight";

const Em = ({ children }: { children: React.ReactNode }) => (
  <span className="font-medium text-foreground">{children}</span>
);

export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="wrap">
        <SectionHeader
          id="about-title"
          title="About Me"
          lede="Passionate about building intelligent systems and driving innovation through data"
        />

        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4 lg:sticky lg:top-[calc(var(--nav-h)+32px)]">
            <h3 className="display-md text-foreground">My Introduction</h3>
            <div className="mt-8 hidden lg:block">
              <a
                href="/resume/ARIJIT_RESUME.pdf"
                download="Arijit_Samal_Resume.pdf"
                className="btn-primary"
              >
                <Download strokeWidth={1.6} aria-hidden="true" />
                Download CV
              </a>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ReadingHighlight className="space-y-7 text-[1.125rem] leading-[1.75] text-foreground/75 lg:text-[1.3125rem] lg:leading-[1.7]">
              <p className="first-letter:float-left first-letter:mr-2.5 first-letter:mt-[0.02em] first-letter:font-[family-name:var(--font-display)] first-letter:text-[4.4em] first-letter:leading-[0.76] first-letter:text-primary">
                Results-driven data scientist with expertise in <Em>big data</Em>,{" "}
                <Em>machine learning</Em>, <Em>deep learning</Em>, and <Em>Gen-AI</Em>.
                Proficient in Python, Big data technologies, PyTorch, and LLMs with a strong
                background in developing data-driven solutions across various domains.
              </p>

              <p>
                My expertise spans across <Em>healthcare</Em>, <Em>e-commerce</Em>,{" "}
                <Em>social media</Em>, and <Em>IoT</Em> domains. I have proven ability to design
                and implement comprehensive data analysis, NLP, Knowledge Graphs, Deep Learning,
                and Computer Vision models.
              </p>

              <p>
                Demonstrated success in <Em>hackathons</Em>, achieved prestigious{" "}
                <Em>scholarships</Em>, conducted impactful <Em>research</Em>, and contributed to{" "}
                <Em>open-source projects</Em>, showcasing strong problem-solving, collaborative,
                and analytical skills with a commitment to innovate and impact using data science.
              </p>
            </ReadingHighlight>

            <div className="mt-10 lg:hidden">
              <a
                href="/resume/ARIJIT_RESUME.pdf"
                download="Arijit_Samal_Resume.pdf"
                className="btn-primary w-full sm:w-auto"
              >
                <Download strokeWidth={1.6} aria-hidden="true" />
                Download CV
              </a>
            </div>
          </div>
        </div>

        {/* Skills, full width */}
        <div className="mt-20 lg:mt-28">
          <SkillGraph />
        </div>
      </div>
    </section>
  );
}
