import type { CSSProperties } from "react";
import { LogoGlyph } from "@/components/orbit-scene";
import { LOGOS, type LogoKey } from "@/lib/logos";

// What Orbyt really connects to. A name with no mark is one whose owner does not publish a free logo set:
// it is shown in type rather than drawn from memory.
const WALL: readonly ({ logo: LogoKey } | { name: string })[] = [
  { logo: "gmail" },
  { name: "Outlook" },
  { name: "Twilio" },
  { logo: "whatsapp" },
  { name: "Retell" },
  { logo: "anthropic" },
  { logo: "googlegemini" },
  { name: "OpenAI" },
  { logo: "ollama" },
  { logo: "stripe" },
  { logo: "postgresql" },
  { logo: "docker" },
  { logo: "github" },
  { logo: "zapier" },
  { logo: "n8n" },
  { logo: "make" },
];

function Item({ item }: { item: (typeof WALL)[number] }) {
  const title = "logo" in item ? LOGOS[item.logo].title : item.name;
  const hex = "logo" in item ? LOGOS[item.logo].hex : undefined;
  return (
    <li
      className="flex shrink-0 items-center gap-2.5 px-7 text-foreground/55 transition-colors duration-300 hover:text-(--brand,var(--foreground))"
      style={hex ? ({ "--brand": `#${hex}` } as CSSProperties) : undefined}
    >
      {"logo" in item && <LogoGlyph name={item.logo} className="size-6" />}
      <span className="text-lg font-semibold tracking-tight whitespace-nowrap">
        {title}
      </span>
    </li>
  );
}

/** A slow row of the tools Orbyt talks to. Each one takes its own brand colour when the pointer is on it. */
export function LogoWall() {
  return (
    <div className="marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <ul
            key={k}
            className="flex shrink-0 items-center"
            aria-hidden={k === 1}
          >
            {WALL.map((item, i) => (
              <Item key={i} item={item} />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
