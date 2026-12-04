import type { Metadata } from "next";
import { AccountPage } from "./account";

export const metadata: Metadata = {
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export function HostedAccountPage() {
  return <AccountPage hosted google={false} legacyEmail={false} mailMode="none" initialMessage={null} />;
}
