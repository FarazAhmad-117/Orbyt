// The public address of the website, with no trailing slash. Set NEXT_PUBLIC_SITE_URL once the domain is chosen;
// until then links and previews point at the local server.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");
