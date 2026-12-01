import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

// Archivo's width axis gives one family both the signage-style condensed headings and the regular UI text.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Orbyt",
  description: "Open-source CRM, email outreach, automation and AI agents.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}
      // The intro script below sets data-intro before React hydrates.
      suppressHydrationWarning
    >
      <head>
        {/* The boarding screen plays once per browser session; later loads skip it. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(sessionStorage.getItem('orbyt-intro'))document.documentElement.dataset.intro='done';else sessionStorage.setItem('orbyt-intro','1')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
