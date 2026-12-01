import type { Metadata } from "next";
import { REPO_URL } from "@/components/marketing";
import { Ext, LegalPage, type LegalSection } from "../legal";

export const metadata: Metadata = {
  title: "Terms · Orbyt",
  description:
    "The terms for using the Orbyt website and software: an open-source licence, no warranty, and your responsibility for the emails and messages you send.",
};

// Sources: LICENSE (AGPL-3.0), ee/LICENSE (a placeholder), README (the commercial licence terms are not drafted,
// the CLA text is not final, and there is no hosted offering).
const SECTIONS: LegalSection[] = [
  {
    title: "What these terms cover",
    body: [
      "They cover the Orbyt website and the Orbyt software published in its repository. Orbyt is software you run yourself. There is no hosted Orbyt service today, so these terms do not cover one.",
    ],
  },
  {
    title: "The software licence",
    body: [
      <>
        The core of Orbyt is released under the{" "}
        <Ext href={`${REPO_URL}/blob/main/LICENSE`}>
          GNU Affero General Public License, version 3
        </Ext>
        . That licence, not this page, decides what you may do with the code:
        use it, study it, change it and share it.
      </>,
      "In short, if you run a modified version as a service that other people use over a network, the licence requires you to offer those people the source of your version. Read the licence itself before you rely on this summary.",
    ],
  },
  {
    title: "Licensed features",
    body: [
      "Single sign-on, the audit log and white-label branding need a licence key. The terms for those licences are not written yet, and no licences are being sold. Terms will be published here before any are.",
    ],
  },
  {
    title: "No warranty",
    body: [
      "Orbyt is provided as it is, without any warranty. The AGPL says so in full. The maintainers are not responsible for lost data, failed deliveries or business you lose by using it. Keep backups, and test before you rely on it.",
    ],
  },
  {
    title: "What you send is on you",
    body: [
      "Whoever runs an installation is responsible for the emails, texts and calls it sends. That includes having a lawful reason to contact each person, honouring unsubscribes, and following the rules that apply to you, such as CAN-SPAM, GDPR and PECR, and CASL.",
      "Orbyt adds unsubscribe headers and a postal-address footer option, but software cannot make a campaign lawful, and no tool can promise that mail lands in the inbox.",
    ],
  },
  {
    title: "Acceptable use",
    body: [
      "Please do not use Orbyt to send spam, to harass anyone, or to break the law. The maintainers cannot see or control what an installation does, so the person who runs it answers for it.",
    ],
  },
  {
    title: "Contributing",
    body: [
      <>
        Contributions need a contributor licence agreement. Its final text is
        not written yet, so outside pull requests are not being merged for now.
        The current draft and the contribution notes are in the{" "}
        <Ext href={REPO_URL}>repository</Ext>.
      </>,
    ],
  },
  {
    title: "Contact and changes",
    body: [
      <>
        Questions about these terms can go to the project on{" "}
        <Ext href={`${REPO_URL}/issues`}>GitHub</Ext>. If they change, the date
        at the top changes with them, and the history is public.
      </>,
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      lead="Free to run, with no"
      em="promises."
      lede="A plain-language summary written by the Orbyt maintainers. The software licence is what governs your use. This page is not legal advice."
      updated="1 December 2026"
      sections={SECTIONS}
    />
  );
}
