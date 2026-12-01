import type { Metadata } from "next";
import { REPO_URL } from "@/components/marketing";
import { Ext, LegalPage, type LegalSection } from "../legal";

export const metadata: Metadata = {
  title: "Privacy · Orbyt",
  description:
    "What the Orbyt website and software do with your data: the website tracks nothing, and the software keeps everything on the server of whoever runs it.",
};

// Each statement is checked against the code or the running site:
// telemetry is switched off in apps/api/src/auth.ts, and the public pages contact only their own host and set no cookies.
const SECTIONS: LegalSection[] = [
  {
    title: "Who this covers",
    body: [
      "This page covers the Orbyt website and the Orbyt software published in its repository. Orbyt is open-source software that you run yourself. There is no hosted Orbyt service today, so the people who run an installation, not the Orbyt maintainers, hold the data inside it.",
      "If you use an installation run by someone else, such as an agency or a company, ask them for their privacy policy. They decide what is kept and for how long.",
    ],
  },
  {
    title: "The website",
    body: [
      "Reading these pages sets no cookies and loads nothing from other companies: no analytics, no advertising, no embedded widgets. The pages contact only their own server.",
      "If you switch between light and dark, the choice is remembered in your browser’s local storage. It never leaves your device.",
    ],
  },
  {
    title: "Accounts in the software",
    body: [
      "When you create an account in an installation, that installation stores your email address, your name, a hash of your password (never the password itself) and your sign-in sessions. A session cookie keeps you signed in.",
      "Everything you add afterwards, such as contacts, deals, messages, notes and files, is kept in that installation’s own PostgreSQL database. Mailbox passwords and tokens are encrypted before they are stored.",
    ],
  },
  {
    title: "The software does not phone home",
    body: [
      "Orbyt sends no usage data to its maintainers. Anonymous telemetry in the sign-in library is switched off in the code.",
      "The software reaches an outside service only when the person running it switches that service on: your email provider, an AI provider with your own key, Twilio or Retell for messages and calls, and Stripe for billing. Each of those has its own privacy policy.",
    ],
  },
  {
    title: "If you receive email sent with Orbyt",
    body: [
      "The sender decides who is emailed and what is said. The software adds a one-click unsubscribe header to every message it sends, and lets the sender add a postal-address footer. Unsubscribing stops further emails from that installation.",
      "The sender can also turn on open and click tracking for a sequence. When it is on, the sender can see whether you opened a message or followed a link. To ask what an installation holds about you, or to have it removed, contact the sender.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "For data in an installation, ask the person who runs it: they can export, correct and delete it. For the website and the repository, there is nothing personal to remove.",
      <>
        Questions about this page can go to the project on{" "}
        <Ext href={`${REPO_URL}/issues`}>GitHub</Ext>. Security problems follow
        the{" "}
        <Ext href={`${REPO_URL}/blob/main/SECURITY.md`}>security policy</Ext>{" "}
        instead, and should not be posted publicly.
      </>,
    ],
  },
  {
    title: "Changes",
    body: [
      "If this page changes, the date at the top changes with it, and the history is public in the repository. If Orbyt ever offers a hosted service, it will get its own policy before it opens.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      lead="Your data stays with whoever"
      em="runs it."
      lede="A plain-language summary written by the Orbyt maintainers. It describes what the code and the website do. It is not legal advice."
      updated="1 December 2026"
      sections={SECTIONS}
    />
  );
}
