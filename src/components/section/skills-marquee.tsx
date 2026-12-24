"use client";

import { getIcon } from "@/lib/icon-registry";
import { cn } from "@/lib/utils";

interface Skill {
  id: string;
  name: string;
  iconKey: string;
}

function Row({ skills, reverse }: { skills: Skill[]; reverse?: boolean }) {
  // Enough copies that one half always overfills the widest screens.
  const half = Array.from({ length: Math.max(2, Math.ceil(16 / skills.length)) }, () => skills).flat();
  return (
    <div className={cn("marquee flex w-max", reverse && "marquee-reverse")}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden className="flex shrink-0">
          {half.map((skill, i) => {
            const Icon = getIcon(skill.iconKey);
            return (
              <li key={i} className="flex items-center gap-3 px-5 sm:gap-4 sm:px-8">
                {Icon && <Icon className="size-6 shrink-0 object-contain sm:size-8" />}
                <span className="display whitespace-nowrap text-2xl sm:text-4xl">{skill.name}</span>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}

export function SkillsMarquee({ skills, title }: { skills: Skill[]; title: string }) {
  if (skills.length === 0) return null;
  const middle = Math.ceil(skills.length / 2);
  return (
    <section
      id="skills"
      aria-label={title}
      className="marquee-group full-bleed flex flex-col gap-4 overflow-hidden border-y bg-background py-6 sm:gap-6 sm:py-8"
    >
      <ul className="sr-only">
        {skills.map((skill) => (
          <li key={skill.id}>{skill.name}</li>
        ))}
      </ul>
      <Row skills={skills.slice(0, middle)} />
      {skills.length > 1 && <Row skills={skills.slice(middle)} reverse />}
    </section>
  );
}
