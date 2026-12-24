"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LogoImage } from "@/components/section/logo-image";
import { Plus } from "lucide-react";
import { useLanguage } from "@/context/language-context";

interface WorkItem {
  id: string;
  company: string;
  href: string;
  location: string;
  title: string;
  titleEn?: string | null;
  logoUrl: string;
  start: string;
  end: string;
  description: string;
  descriptionEn?: string | null;
  badges: string[];
}

export function WorkSectionClient({ work }: { work: WorkItem[] }) {
  const { language } = useLanguage();

  return (
    <Accordion type="single" collapsible defaultValue={work[0]?.id} className="w-full border-t">
      {work.map((item) => {
        const displayTitle = language === "en" ? item.titleEn || item.title : item.title;
        const displayDesc = language === "en" ? item.descriptionEn || item.description : item.description;

        return (
          <AccordionItem key={item.id} value={item.id} className="border-b">
            <AccordionTrigger className="group cursor-pointer rounded-none py-6 hover:no-underline [&>svg]:hidden">
              <div className="flex w-full items-center gap-4 text-left sm:gap-5">
                <LogoImage src={item.logoUrl} alt="" />
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 sm:text-2xl">
                    {item.company}
                  </p>
                  <p className="mt-1 text-sm font-normal text-muted-foreground sm:text-base">{displayTitle}</p>
                  <p className="mt-1 text-sm font-normal tabular-nums text-muted-foreground sm:hidden">
                    {item.start} - {item.end}
                  </p>
                </div>
                <span className="hidden shrink-0 text-sm font-normal tabular-nums text-muted-foreground sm:block">
                  {item.start} - {item.end}
                </span>
                <Plus className="size-5 shrink-0 transition-all duration-300 group-hover:text-signal group-data-[state=open]:rotate-45 group-data-[state=open]:text-signal" />
              </div>
            </AccordionTrigger>
            <AccordionContent className="max-w-[62ch] pb-7 text-base leading-relaxed text-muted-foreground sm:pl-15">
              {displayDesc}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
