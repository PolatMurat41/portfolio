"use client";

import { AnimatedDotGrid } from "@/components/magicui/animated-dot-grid";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/context/language-context";
import { translations } from "@/lib/translations";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

const DOT_MASK = "linear-gradient(to left, black, transparent 75%)";

export default function ArticlesSection() {
  const { language } = useLanguage();
  const t = translations[language].articles;

  return (
    <section id="articles" className="flex flex-col gap-10 md:gap-14">
      <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
        <h2 className="display text-4xl sm:text-6xl lg:col-span-8">{t.title}</h2>
        <p className="max-w-[46ch] text-muted-foreground lg:col-span-4">{t.subtitle}</p>
      </Reveal>

      <Reveal>
        <article className="relative overflow-hidden rounded-3xl bg-signal text-signal-foreground">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <AnimatedDotGrid
              squareSize={4}
              gridGap={4}
              maxOpacity={0.34}
              color="var(--signal-foreground)"
              interactive
              wave
              style={{ maskImage: DOT_MASK, WebkitMaskImage: DOT_MASK }}
            />
          </div>
          <div className="relative flex flex-col gap-8 p-6 sm:p-10 lg:p-14">
            <p className="text-sm font-semibold sm:text-base">{t.paperBadge}</p>
            <h3 className="display max-w-[15ch] text-4xl sm:text-6xl lg:text-7xl">{t.paperTitle}</h3>
            <div className="grid max-w-4xl gap-6 font-medium leading-relaxed md:grid-cols-5 md:gap-10">
              <p className="text-pretty md:col-span-3">{t.paperDesc}</p>
              <p className="text-pretty md:col-span-2">
                <span className="block font-bold">{t.authorsLabel}</span>
                {t.authors}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                href="/blog/nowcasting-inflation-using-online-prices"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-signal-foreground px-6 font-semibold text-signal transition-transform hover:scale-[1.03]"
              >
                {t.readPaper}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="https://cefis.bilgi.edu.tr/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline"
              >
                {t.viewCefis}
                <ArrowUpRight className="size-4" />
              </a>
            </div>
          </div>
        </article>
      </Reveal>
    </section>
  );
}
