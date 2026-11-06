import type { Metadata } from "next";
import { AccountPanel } from "@/components/account-panel";
import { GetTheAppSection } from "@/components/get-the-app";
import { ReminderSettings } from "@/components/reminders";

export const metadata: Metadata = { title: "Account", robots: { index: false } };

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <AccountPanel />
      <ReminderSettings />
      <GetTheAppSection />
    </div>
  );
}
