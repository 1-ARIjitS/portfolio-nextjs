import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  id: string;
  title: string;
  lede?: React.ReactNode;
  className?: string;
}

/**
 * The one section head: a hairline that draws as it enters, the serif title on the
 * left, the lede on the right. CSS scroll timeline only; visible by default.
 */
export default function SectionHeader({ id, title, lede, className }: SectionHeaderProps) {
  return (
    <header className={cn("mb-14 lg:mb-20", className)}>
      <div className="h-px w-full bg-border reveal-rule" aria-hidden="true" />
      <div className="mt-7 lg:mt-9 grid gap-5 lg:grid-cols-12 lg:items-end reveal">
        <h2 id={id} className="display-lg text-foreground lg:col-span-7">
          {title}
        </h2>
        {lede ? <p className="lede lg:col-span-5 lg:justify-self-end">{lede}</p> : null}
      </div>
    </header>
  );
}
