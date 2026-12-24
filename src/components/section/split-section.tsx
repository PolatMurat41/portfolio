import { Reveal } from "@/components/reveal";

/** Large heading that stays pinned beside its content on wide screens. */
export function SplitSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <Reveal className="lg:sticky lg:top-24">
          <h2 className="display text-4xl sm:text-5xl lg:text-4xl xl:text-5xl">{title}</h2>
        </Reveal>
      </div>
      <div className="min-w-0 lg:col-span-8">{children}</div>
    </section>
  );
}
