import {
  FileText,
  MessageSquareText,
  Phone,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import { LOGOS, type LogoKey } from "@/lib/logos";

/** A brand mark from the logo set, in the colour of the text around it. */
export function LogoGlyph({
  name,
  className = "size-4",
}: {
  name: LogoKey;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d={LOGOS[name].path} />
    </svg>
  );
}

interface Rider {
  label: string;
  /** Degrees around the ring, from twelve o'clock. */
  at: number;
  logo?: LogoKey;
  icon?: LucideIcon;
}
interface Ring {
  /** Diameter, as a share of the scene. */
  size: number;
  /** One full turn. */
  time: string;
  reverse?: boolean;
  riders: Rider[];
}

// Every rider is something Orbyt really connects to: mailboxes, SMS and WhatsApp, voice, forms, webhooks, AI, billing.
const RINGS: Ring[] = [
  {
    size: 50,
    time: "80s",
    riders: [
      { label: "Email", logo: "gmail", at: 25 },
      { label: "SMS", icon: MessageSquareText, at: 205 },
    ],
  },
  {
    size: 76,
    time: "120s",
    reverse: true,
    riders: [
      { label: "WhatsApp", logo: "whatsapp", at: 70 },
      { label: "Voice", icon: Phone, at: 185 },
      { label: "Forms", icon: FileText, at: 295 },
    ],
  },
  {
    size: 100,
    time: "170s",
    riders: [
      { label: "Webhooks", icon: Webhook, at: 15 },
      { label: "Claude", logo: "anthropic", at: 125 },
      { label: "Stripe", logo: "stripe", at: 240 },
    ],
  },
];

function Chip({ rider }: { rider: Rider }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shadow-[0_6px_16px_-8px_rgb(10_30_20/0.4)]">
      {rider.logo ? (
        <LogoGlyph name={rider.logo} className="size-3.5" />
      ) : rider.icon ? (
        <rider.icon className="size-3.5" aria-hidden />
      ) : null}
      {rider.label}
    </span>
  );
}

/**
 * The hero picture: a customer at the centre and the channels Orbyt reaches them on riding three rings.
 * The rings turn slowly and the chips turn back so they stay readable; hovering pauses it. Pure CSS.
 */
export function OrbitScene({ className }: { className?: string }) {
  return (
    <div
      className={`orbit relative mx-auto aspect-square w-[calc(100%-5rem)] max-w-[34rem] sm:w-full ${className ?? ""}`}
      role="img"
      aria-label="A customer at the centre, with email, SMS, WhatsApp, voice, forms, webhooks, AI and billing orbiting around them"
    >
      {RINGS.map((ring) => (
        <div
          key={ring.size}
          aria-hidden
          className="absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2"
          style={{ width: `${ring.size}%` }}
        >
          <div
            className="orbit-ring size-full rounded-full border border-dashed border-foreground/20"
            style={
              {
                "--orbit-time": ring.time,
                animationDirection: ring.reverse ? "reverse" : undefined,
              } as CSSProperties
            }
          >
            {ring.riders.map((rider) => (
              <div
                key={rider.label}
                className="absolute inset-0"
                style={{ transform: `rotate(${rider.at}deg)` }}
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div style={{ transform: `rotate(${-rider.at}deg)` }}>
                    <div
                      className="orbit-rider"
                      style={
                        {
                          "--orbit-time": ring.time,
                          animationDirection: ring.reverse
                            ? "reverse"
                            : undefined,
                        } as CSSProperties
                      }
                    >
                      <Chip rider={rider} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* The customer: everything else turns around this card. */}
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-card p-3 sm:w-[40%] sm:p-3.5 shadow-[0_24px_50px_-24px_rgb(10_30_20/0.55)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest text-xs font-bold text-lime">
            MC
          </span>
          <span className="grid min-w-0 leading-tight">
            <span className="truncate text-sm font-bold">Maya Chen</span>
            <span className="truncate text-[0.7rem] text-muted-foreground">
              maya@northwind.example
            </span>
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[0.65rem] font-semibold">
          <span className="rounded-full bg-accent px-2 py-0.5">lead</span>
          <span className="rounded-full bg-signal/15 px-2 py-0.5 text-signal">
            replied
          </span>
        </div>
        <p className="mt-2.5 text-[0.62rem] text-muted-foreground">
          Sample contact
        </p>
      </div>

      {/* Two things the system just did, hovering at the edge of the scene. */}
      <div
        aria-hidden
        className="drift absolute top-[3%] -left-[2%] hidden max-w-[11rem] rounded-xl border bg-card px-3 py-2 text-[0.7rem] leading-snug shadow-md sm:block"
        style={{ "--i": 0 } as CSSProperties}
      >
        <b className="block">Reply detected</b>
        <span className="text-muted-foreground">
          Sequence stopped for Maya.
        </span>
      </div>
      <div
        aria-hidden
        className="drift absolute -right-[2%] bottom-[6%] hidden max-w-[11rem] rounded-xl border bg-card px-3 py-2 text-[0.7rem] leading-snug shadow-md sm:block"
        style={{ "--i": 1 } as CSSProperties}
      >
        <b className="block">Deal moved</b>
        <span className="text-muted-foreground">Qualified → Proposal.</span>
      </div>
    </div>
  );
}
