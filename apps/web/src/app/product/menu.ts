import {
  Bot,
  Building2,
  Inbox,
  Send,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/** The product pages, in the order the header menu and footer list them. Page content lives in pages.tsx. */
export const PRODUCT: readonly {
  slug: string;
  name: string;
  blurb: string;
  icon: LucideIcon;
}[] = [
  {
    slug: "crm",
    name: "CRM",
    blurb: "Contacts, deals and tasks on one record.",
    icon: Users,
  },
  {
    slug: "cold-email",
    name: "Cold email",
    blurb: "Sequences that stop when they reply.",
    icon: Send,
  },
  {
    slug: "inbox",
    name: "Inbox",
    blurb: "Email, SMS, WhatsApp and calls together.",
    icon: Inbox,
  },
  {
    slug: "workflows",
    name: "Workflows",
    blurb: "Automations you can read on a canvas.",
    icon: Workflow,
  },
  {
    slug: "ai",
    name: "AI agents",
    blurb: "Your key, your documents, your approval.",
    icon: Bot,
  },
  {
    slug: "agencies",
    name: "Agencies",
    blurb: "A sub-account for every client.",
    icon: Building2,
  },
];
