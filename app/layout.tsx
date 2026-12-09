import type { Metadata } from "next";
import type { ReactNode } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getBetterAuthBaseURL } from "@/lib/auth-config";
import { SITE } from "@/lib/site";
import "./globals.css";
// import LayoutStateDemo from "@/components/LayoutStateDemo";

export const metadata: Metadata = {
  metadataBase: new URL(getBetterAuthBaseURL()),
  title: {
    default: SITE.name,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  authors: [{ name: SITE.author }],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body>
        <a className="skip-link" href="#main-content">
          Przejdź do treści
        </a>
        <div id="page">
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
