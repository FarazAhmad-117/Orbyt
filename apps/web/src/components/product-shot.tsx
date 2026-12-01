import Image from "next/image";
import { cn } from "cn";

// The colour field behind a screenshot: a base colour plus two soft pools of light. Pure CSS, so the
// site looks finished before any generated art exists.
export const WASH = {
  forest:
    "bg-forest bg-[image:radial-gradient(75%_65%_at_15%_0%,oklch(0.56_0.15_150),transparent_62%),radial-gradient(60%_55%_at_100%_100%,oklch(0.88_0.19_122/0.75),transparent_62%)]",
  lime: "bg-[color:oklch(0.93_0.06_125)] bg-[image:radial-gradient(70%_60%_at_85%_0%,oklch(0.9_0.2_122),transparent_60%),radial-gradient(60%_60%_at_0%_100%,oklch(0.82_0.1_160/0.7),transparent_60%)]",
  ink: "bg-ink bg-[image:radial-gradient(70%_60%_at_80%_0%,oklch(0.42_0.12_160),transparent_60%),radial-gradient(55%_50%_at_0%_100%,oklch(0.45_0.14_140/0.7),transparent_60%)]",
} as const;

/** The label every picture of made-up data carries, under the picture so it never covers anything. */
export function SampleNote() {
  return (
    <figcaption className="mt-2.5 text-right text-xs text-muted-foreground">
      Sample data
    </figcaption>
  );
}

/**
 * A real screen of the app, sitting on a colour wash, labelled as sample data (the demo workspace is made up;
 * the product is not). Pass the screenshot's own pixel size so the layout does not jump.
 */
export function ProductShot({
  src,
  alt,
  width,
  height,
  wash = "forest",
  priority,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  wash?: keyof typeof WASH;
  priority?: boolean;
  className?: string;
}) {
  return (
    <figure className={cn("relative", className)}>
      <div
        className={cn(
          "rounded-[1.75rem] p-3 sm:rounded-[2.25rem] sm:p-7",
          WASH[wash],
        )}
      >
        <div className="overflow-hidden rounded-xl bg-card shadow-[0_34px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-black/10 sm:rounded-2xl">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            priority={priority}
            sizes="(min-width: 1152px) 1100px, 100vw"
            className="h-auto w-full"
          />
        </div>
      </div>
      <SampleNote />
    </figure>
  );
}
