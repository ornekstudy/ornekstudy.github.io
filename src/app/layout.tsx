import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import "./redesign.css";
import "./workspace.css";
import "./exam.css";
import "./scratchpad.css";
import "./intro.css";
import "./study-art.css";
import "./reader-entry.css";
import { AccountBoundary } from "@/components/account-boundary";
import { Shell } from "@/components/shell";
import { accountsOrigin, studySiteOrigin } from "@/lib/published-site";

export const metadata: Metadata = {
  title: {
    default: "Ornek Study — пространство для математики",
    template: "%s · Ornek Study",
  },
  description:
    "Готовься к ЕНТ и SAT Math, изучай школьную математику и решай задачи с пошаговыми объяснениями и черновиком.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      {accountsOrigin && <head>
        <link rel="preload" as="fetch" href={accountsOrigin + "/api/site-session"} crossOrigin="use-credentials" />
      </head>}
      <body>
        <AccountBoundary>
          <Shell compactAccount={Boolean(studySiteOrigin)}>{children}</Shell>
        </AccountBoundary>
      </body>
    </html>
  );
}
