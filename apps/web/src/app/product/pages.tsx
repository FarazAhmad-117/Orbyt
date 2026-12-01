import type { ReactNode } from "react";
import { ProductShot } from "@/components/product-shot";
import { DraftVignette, SequenceVignette } from "@/components/vignettes";

type Pair = readonly [title: string, text: string];

export interface ProductContent {
  /** Headline: `lead`, then `em` in the serif italic. */
  lead: string;
  em: string;
  lede: string;
  media: ReactNode;
  /** A wide screen sits under the text; a small picture sits beside it. */
  wide: boolean;
  steps: readonly Pair[];
  features: readonly Pair[];
  /** An honest limit, shown in its own panel. */
  note?: Pair;
  /** Slugs of the pages to suggest next. */
  related: readonly [string, string];
  closing: string;
}

// Every line below is something the code does today; see apps/api for the source of each claim.
export const CONTENT: Record<string, ProductContent> = {
  crm: {
    lead: "Every lead, deal and task on",
    em: "one record.",
    lede: "Orbyt’s CRM keeps the people, the money and the to-do list together, so nobody has to ask which spreadsheet is the latest.",
    wide: true,
    media: (
      <ProductShot
        src="/shots/contacts.png"
        alt="The contacts list: names, sources and tags, with search, a tag filter, and CSV import and export"
        wash="forest"
        width={2368}
        height={1280}
      />
    ),
    steps: [
      [
        "Bring people in",
        "Add them by hand, import a CSV, capture them from a form on your website, or send them through the API.",
      ],
      [
        "Shape the record",
        "Tags and custom fields describe each client’s business without changing the product.",
      ],
      [
        "Run the pipeline",
        "Drag deals between stages you name, or flip to a list to search and filter.",
      ],
      [
        "Let tasks do the nagging",
        "Tasks sit on the contact, and workflows create them when something happens.",
      ],
    ],
    features: [
      [
        "People and companies",
        "Contacts with their company, source and tags, and a record of notes, tasks and activity.",
      ],
      ["Tags", "Filter the list by tag and change many contacts at once."],
      [
        "Custom fields",
        "Add fields per workspace, so each client keeps the data they care about.",
      ],
      [
        "Deals and pipelines",
        "A board and a list, stages you name, and the value of every stage on top.",
      ],
      [
        "Tasks",
        "Due dates, an overdue flag, and a clear list of what is due today.",
      ],
      [
        "CSV import and export",
        "Bring contacts in from a file and take them out the same way.",
      ],
      [
        "Search everywhere",
        "Find contacts by name or email, and jump to any page from the command palette.",
      ],
      [
        "An API for all of it",
        "Everything in the app has an endpoint, with API keys you can revoke.",
      ],
    ],
    related: ["cold-email", "workflows"],
    closing: "Put your leads in one place.",
  },

  "cold-email": {
    lead: "Cold email that stops when they",
    em: "reply.",
    lede: "Write the sequence once. Orbyt sends it from your own mailboxes inside each person’s working hours, and the moment a reply or a bounce arrives, the rest stops.",
    wide: false,
    media: <SequenceVignette />,
    steps: [
      [
        "Connect your mailboxes",
        "Gmail, Google Workspace and Microsoft 365 sign in with OAuth. Any other provider connects over SMTP and IMAP. Passwords are stored encrypted.",
      ],
      [
        "Check your DNS",
        "Orbyt looks at SPF, DKIM, DMARC, MX and blocklists for your domain before you send a single email.",
      ],
      [
        "Write the sequence",
        "A few emails with delays between them. Merge tags take a fallback, so a missing first name never reads as a blank.",
      ],
      [
        "Enrol and let it run",
        "Sends are spread across your mailboxes, inside working hours, within each mailbox’s limits.",
      ],
    ],
    features: [
      [
        "Send windows",
        "Each email goes out inside working hours in the recipient’s own timezone.",
      ],
      [
        "Mailbox rotation",
        "Several mailboxes share the load, so no single address does all the sending.",
      ],
      [
        "Limits and warm-up",
        "A daily and an hourly limit per mailbox, with a ramp for new addresses.",
      ],
      [
        "Deliverability check",
        "SPF, DKIM, DMARC, MX and blocklist results for any domain you send from.",
      ],
      [
        "Replies and bounces",
        "Replies are threaded to the contact. A reply or a bounce ends the sequence for that person.",
      ],
      [
        "Unsubscribe and footer",
        "Every email carries an unsubscribe link and your postal-address footer. They cannot be left out.",
      ],
    ],
    note: [
      "No tool can promise inbox placement.",
      "Orbyt gives you the checks, the pacing and the warm-up, which is the part you control.",
    ],
    related: ["inbox", "workflows"],
    closing: "Send the first sequence.",
  },

  inbox: {
    lead: "Every reply, in",
    em: "one inbox.",
    lede: "Email replies, text messages, WhatsApp and calls land in one list, each tied to the contact it belongs to.",
    wide: false,
    media: <DraftVignette />,
    steps: [
      [
        "Connect a channel",
        "Mailboxes for email, Twilio for SMS and WhatsApp, Retell for voice calls. Each uses your own account.",
      ],
      [
        "Replies arrive",
        "Every message is threaded to its contact. Filter the list by open, unread or closed.",
      ],
      [
        "Answer or approve",
        "Write your reply, or let Orbyt draft one from your knowledge base and approve it.",
      ],
      [
        "Close the loop",
        "A workflow can react to a reply: tag the contact, create a task, tell someone.",
      ],
    ],
    features: [
      [
        "Email threads",
        "Replies to your sequences, threaded under the contact they came from.",
      ],
      [
        "SMS and WhatsApp",
        "Through your own Twilio account. Incoming messages are checked against Twilio’s signature.",
      ],
      ["Voice", "Place calls from a workflow through your own Retell account."],
      [
        "Open, unread, closed",
        "Triage the list the way you triage anything else.",
      ],
      [
        "AI drafts",
        "A draft is written from your documents, and a person reads it before it is sent.",
      ],
      [
        "Sync now",
        "Pull new mail when you do not want to wait for the next check.",
      ],
    ],
    related: ["ai", "cold-email"],
    closing: "Answer everyone from one place.",
  },

  workflows: {
    lead: "Automations you can",
    em: "read.",
    lede: "Build a workflow on a canvas: pick what starts it, then chain the steps. Every run is recorded, so you can see what each step did.",
    wide: false,
    media: (
      <ProductShot
        src="/shots/workflow.png"
        alt="The workflow canvas: a reply arrives, is tagged, then branches on whether the person sounds interested into a task or a wait and a note"
        wash="forest"
        width={890}
        height={896}
      />
    ),
    steps: [
      [
        "Start from a template",
        "Six templates cover the follow-ups everyone writes: welcome new contacts, follow up form leads, handle replies, celebrate won deals, take in leads from another system, review the pipeline weekly.",
      ],
      [
        "Choose a trigger",
        "An event inside Orbyt, a webhook from another tool, or a schedule.",
      ],
      [
        "Add the steps",
        "Wait, branch, tag, update the contact, create a task, send a text, call an API, ask an AI.",
      ],
      [
        "Activate and watch",
        "Switch it on when you are ready. The run history shows what each step did.",
      ],
    ],
    features: [
      [
        "Three kinds of trigger",
        "Events, webhooks and schedules. A webhook workflow shows its URL and only listens once it is active.",
      ],
      [
        "Conditions",
        "Branch on equals, contains, greater than, exists and more, using the contact or the event.",
      ],
      ["Contact steps", "Tag, update fields, add a note, create a task."],
      ["Messages", "Send an SMS or place a voice call."],
      [
        "HTTP requests",
        "Call any API. Requests to private network addresses are blocked.",
      ],
      [
        "AI step",
        "Ask your own model to classify or write something, then use the answer in the next step.",
      ],
      [
        "Sequences",
        "Enrol the contact in an email sequence from inside a workflow.",
      ],
      [
        "Checked on save",
        "A workflow needs exactly one trigger, and every step has to be reachable from it.",
      ],
    ],
    note: [
      "Loops are not supported yet.",
      "A workflow runs forward from its trigger and stops at its last step.",
    ],
    related: ["crm", "ai"],
    closing: "Automate the first follow-up.",
  },

  ai: {
    lead: "AI that drafts. You",
    em: "decide.",
    lede: "Connect your own AI provider and teach Orbyt what you know. It drafts replies for you to approve, and chat agents answer visitors on your site from your documents.",
    wide: true,
    media: (
      <ProductShot
        src="/shots/knowledge.png"
        alt="Knowledge and chat: add documents about your business, try a question, and create a chat agent"
        wash="lime"
        width={2368}
        height={1120}
      />
    ),
    steps: [
      [
        "Add your key",
        "Anthropic, OpenAI, Gemini, or Ollama running on your own machine. Orbyt has no AI of its own to resell.",
      ],
      [
        "Write what you know",
        "Add documents to the knowledge base: opening hours, prices, how you work.",
      ],
      [
        "Create a chat agent",
        "It gets a public endpoint for a chat widget on your site. Visitors ask, and the agent answers from your documents.",
      ],
      [
        "Review the drafts",
        "Incoming replies are classified and an answer is drafted for you to approve.",
      ],
    ],
    features: [
      [
        "Your provider",
        "Anthropic, OpenAI, Gemini or a self-hosted Ollama. Switch without changing anything else.",
      ],
      [
        "A monthly cap",
        "Set a usage limit so a busy month cannot surprise you.",
      ],
      [
        "Chat agents",
        "Anyone who leaves an email in the chat becomes a contact.",
      ],
      [
        "Knowledge base",
        "Plain documents that the agents and the email drafts both use.",
      ],
      [
        "An AI step in workflows",
        "Classify or write something, then use the result in the steps that follow.",
      ],
      [
        "Try it first",
        "Ask a question inside the app and read the answer before the agent is live.",
      ],
    ],
    note: [
      "AI can be wrong.",
      "Email drafts always wait for a person. Chat agents answer on their own, so keep their instructions specific and their documents current.",
    ],
    related: ["inbox", "workflows"],
    closing: "Bring your own AI.",
  },

  agencies: {
    lead: "A sub-account for every",
    em: "client.",
    lede: "Each client gets their own contacts, deals, mailboxes and settings. You see every client from one view. They only ever see their own.",
    wide: true,
    media: (
      <ProductShot
        src="/shots/agency.png"
        alt="The agency view: a card for each client sub-account with its contacts, open deals and pipeline value"
        wash="lime"
        width={2368}
        height={1280}
      />
    ),
    steps: [
      [
        "Create a sub-account",
        "Give it a name and you are inside an empty, separate workspace.",
      ],
      [
        "Invite people",
        "Invite links, with admin or member roles for each sub-account.",
      ],
      [
        "Work from the agency view",
        "Every client’s contacts, open deals and pipeline value on one screen.",
      ],
      [
        "Switch in one click",
        "The switcher always shows which client you are in.",
      ],
    ],
    features: [
      [
        "Row-level security",
        "Clients are separated in the database itself, not just hidden in the interface.",
      ],
      [
        "Rename and delete",
        "Remove a sub-account when a client leaves. The last one cannot be deleted.",
      ],
      [
        "Invitations",
        "An invite link only works for the email address it was sent to.",
      ],
      [
        "Import from GoHighLevel",
        "Move a client’s contacts and opportunities across from your CSV exports.",
      ],
      [
        "Teams per client",
        "Admins and members are set for each sub-account on its own.",
      ],
      [
        "White-label, sign-in and audit",
        "Your name, logo and colour, OpenID Connect sign-in and an audit log, with a licence key.",
      ],
    ],
    note: [
      "The last item needs a licence key.",
      "Everything else here works on a plain community install.",
    ],
    related: ["crm", "workflows"],
    closing: "Give every client a home.",
  },
};
