/* eslint-disable @next/next/no-img-element */
"use client";

import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/context/language-context";
import { getIcon } from "@/lib/icon-registry";
import { translations } from "@/lib/translations";
import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import Markdown from "react-markdown";

const PROJECT_SCREENSHOTS: Record<string, string> = {
  skorunkalbi: "/projects/skorunkalbi.png",
  "bi-lgi-cefis": "/projects/bi-lgi-cefis.png",
  "bilgi-running-community": "/projects/bilgi-running-community.png",
  "rafine-s-v-tuz": "/projects/rafine-s-v-tuz.png",
  "korfez-kuyumculuk": "/projects/korfez-kuyumculuk.png",
  "k-rfez-kuyumculuk": "/projects/korfez-kuyumculuk.png",
  "end-striyel-s-t-tedarik": "/projects/end-striyel-s-t-tedarik.png",
  adiatank: "/projects/adiatank.png",
};

interface Project {
  id: string;
  title: string;
  titleEn?: string | null;
  href: string;
  dates: string;
  active: boolean;
  description: string;
  descriptionEn?: string | null;
  technologies: string[];
  image: string;
  video: string;
  links: unknown;
  sortOrder: number;
}

interface ProjectLink {
  type: string;
  href: string;
  iconKey: string;
}

interface StackCardProps {
  index: number;
  total: number;
  progress: MotionValue<number>;
  title: string;
  description: string;
  image: string;
  project: Project;
}

function ProjectMedia({ video, image, title }: { video: string; image: string; title: string }) {
  const [imageError, setImageError] = useState(false);
  const media =
    "absolute inset-0 size-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105";
  if (video) return <video src={video} autoPlay loop muted playsInline className={media} />;
  if (!image || imageError) return <div className="absolute inset-0 bg-muted" />;
  return <img src={image} alt={title} loading="lazy" className={media} onError={() => setImageError(true)} />;
}

// Cards pin one after another; those underneath shrink back as more arrive.
function StackCard({ index, total, progress, title, description, image, project }: StackCardProps) {
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - index - 1) * 0.022]);
  const links = (project.links ?? []) as ProjectLink[];

  return (
    <div className="md:sticky" style={{ top: `calc(4.5rem + ${index * 10}px)` }}>
      <motion.article
        style={{ scale, transformOrigin: "top center" }}
        className="group relative grid overflow-hidden rounded-3xl border bg-card md:h-[min(68vh,540px)] md:grid-cols-12 md:shadow-[0_-18px_50px_-30px_rgb(0_0_0/0.45)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden border-b md:order-2 md:col-span-7 md:aspect-auto md:border-b-0 md:border-l">
          <ProjectMedia video={project.video} image={image} title={title} />
        </div>
        <div className="flex flex-col gap-5 p-6 sm:p-8 md:col-span-5 lg:p-10">
          <h3 className="display text-3xl hyphens-auto break-words lg:text-[2.6rem]">
            {/* Stretched link: the whole card opens the project. */}
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-signal focus-visible:after:ring-inset"
            >
              {title}
            </a>
          </h3>
          <div className="text-[15px] leading-relaxed text-muted-foreground md:line-clamp-6">
            <Markdown>{description}</Markdown>
          </div>
          <p className="text-sm text-foreground/80">{project.technologies.join(", ")}</p>
          <div className="mt-auto flex items-end justify-between gap-4">
            <div className="relative z-10 flex flex-wrap gap-x-4 gap-y-2">
              {links.map((link) => {
                const Icon = getIcon(link.iconKey);
                return (
                  <a
                    key={link.href + link.type}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {Icon && <Icon className="size-4" />}
                    {link.type}
                  </a>
                );
              })}
            </div>
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-all duration-300 group-hover:rotate-45 group-hover:bg-signal group-hover:text-signal-foreground"
            >
              <ArrowUpRight className="size-6" />
            </span>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectsSectionClient({ projects }: { projects: Project[] }) {
  const { language } = useLanguage();
  const t = translations[language].projects;
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });

  return (
    <section id="projects" className="flex flex-col gap-10 md:gap-14">
      <Reveal>
        <h2 className="display max-w-[14ch] text-[clamp(2rem,10.2vw,3rem)] sm:text-7xl lg:text-8xl">{t.title}</h2>
      </Reveal>
      <div ref={stackRef} className="flex flex-col gap-6 md:gap-[18vh]">
        {projects.map((project, index) => {
          const slug = project.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
          const localized = (t.items as Record<string, { title: string; description: string }>)[slug];

          // Priority: DB English field -> fallback dictionary -> primary DB field
          return (
            <StackCard
              key={project.id}
              index={index}
              total={projects.length}
              progress={scrollYProgress}
              project={project}
              image={project.image || PROJECT_SCREENSHOTS[slug] || ""}
              title={language === "en" ? project.titleEn || localized?.title || project.title : project.title}
              description={
                language === "en"
                  ? project.descriptionEn || localized?.description || project.description
                  : project.description
              }
            />
          );
        })}
      </div>
    </section>
  );
}
