"use client";

import { useChat } from "@/components/chat/chat-provider";
import { HalftonePortrait } from "@/components/halftone-portrait";
import { Reveal } from "@/components/reveal";
import { LogoImage } from "@/components/section/logo-image";
import { SkillsMarquee } from "@/components/section/skills-marquee";
import { SplitSection } from "@/components/section/split-section";
import { useLanguage } from "@/context/language-context";
import { translations } from "@/lib/translations";
import { ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import Markdown from "react-markdown";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

interface Profile {
  name: string;
  initials: string;
  location: string;
  locationLink: string;
  description: string;
  descriptionEn?: string | null;
  summary: string;
  summaryEn?: string | null;
  avatarUrl: string;
}

interface Education {
  id: string;
  school: string;
  href: string;
  degree: string;
  logoUrl: string;
  start: string;
  end: string;
  sortOrder: number;
}

interface Skill {
  id: string;
  name: string;
  iconKey: string;
  sortOrder: number;
}

interface HomeContentProps {
  profile: Profile;
  education: Education[];
  skills: Skill[];
  workComponent: React.ReactNode;
  projectsComponent: React.ReactNode;
  articlesComponent: React.ReactNode;
  hackathonsComponent: React.ReactNode;
}

export function HomeContent({
  profile,
  education,
  skills,
  workComponent,
  projectsComponent,
  articlesComponent,
  hackathonsComponent,
}: HomeContentProps) {
  const { language } = useLanguage();
  const t = translations[language];
  const chat = useChat();

  // Dynamic summary based on selected language, reading directly from database
  const activeSummary =
    language === "en"
      ? profile.summaryEn || t.about.summary
      : profile.summary || t.about.summary;
  const nameLines = profile.name.split(" ");
  const activeDescription =
    language === "en"
      ? profile.descriptionEn || profile.description
      : profile.description;

  return (
    <main className="flex flex-col gap-28 sm:gap-40">
      <div>
        <section
          id="hero"
          className="relative flex min-h-[calc(100svh-7rem)] flex-col justify-end pb-24 pt-6 md:justify-center md:pb-16"
        >
          <HalftonePortrait
            src={profile.avatarUrl}
            alt={profile.name}
            initials={profile.initials}
            className="mx-auto aspect-[4/5] w-[min(74vw,330px)] [mask-image:linear-gradient(black_72%,transparent_98%)] md:absolute md:bottom-0 md:right-0 md:w-[min(48%,570px)] md:[mask-image:none]"
          />
          <div className="pointer-events-none relative -mt-6 md:mt-0">
            <h1>
              <motion.span
                className="mb-3 block text-lg font-medium sm:text-2xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                {t.hero.greeting}
              </motion.span>
              {nameLines.map((line, i) => (
                <span key={line + i} className="block overflow-hidden">
                  <motion.span
                    className="display-hero block"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, delay: 0.1 + i * 0.1, ease: EASE_OUT }}
                  >
                    {/* The source spelling is Turkish whatever the page language. */}
                    {line.toLocaleUpperCase("tr")}{" "}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.div
              className="pointer-events-auto mt-7 flex w-fit max-w-md flex-col gap-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: EASE_OUT }}
            >
              <p className="text-xl font-medium leading-snug tracking-tight sm:text-2xl">{activeDescription}</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                {chat && (
                  <button
                    type="button"
                    onClick={() => chat.openChat()}
                    className="group inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-signal px-6 font-semibold text-signal-foreground transition-transform hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <Sparkles className="size-4 transition-transform group-hover:rotate-12" />
                    {t.hero.ctaAskAi}
                  </button>
                )}
                {profile.location && (
                  <a
                    href={profile.locationLink || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <MapPin className="size-4" />
                    {profile.location}
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </section>
        <SkillsMarquee skills={skills} title={t.skills.title} />
      </div>

      <SplitSection id="about" title={t.about.title}>
        <Reveal>
          <div className="about-copy prose prose-neutral prose-lg max-w-[68ch] text-pretty text-foreground/80 dark:prose-invert">
            <Markdown>{activeSummary}</Markdown>
          </div>
        </Reveal>
      </SplitSection>

      {projectsComponent}

      <SplitSection id="work" title={t.work.title}>
        <Reveal>{workComponent}</Reveal>
      </SplitSection>

      {articlesComponent}

      <SplitSection id="education" title={t.education.title}>
        <Reveal className="border-t">
          {education.map((item) => (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 border-b py-6 sm:gap-5"
            >
              <LogoImage src={item.logoUrl} alt="" />
              <div className="min-w-0 flex-1">
                <h3 className="text-xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 sm:text-2xl">
                  {item.school}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">{item.degree}</p>
                <p className="mt-1 text-sm tabular-nums text-muted-foreground sm:hidden">
                  {item.start} - {item.end}
                </p>
              </div>
              <span className="hidden shrink-0 text-sm tabular-nums text-muted-foreground sm:block">
                {item.start} - {item.end}
              </span>
              <ArrowUpRight className="size-5 shrink-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" />
            </a>
          ))}
        </Reveal>
      </SplitSection>

      {hackathonsComponent}
    </main>
  );
}
