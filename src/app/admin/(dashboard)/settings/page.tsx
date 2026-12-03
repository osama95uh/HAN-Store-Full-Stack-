import { connection } from "next/server";
import React from "react";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/DashboardBits";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const instant = false;

export default async function AdminSettingsPage() {
  await connection();
  const settings = await getSettings();

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="স্টোরের তথ্য, ডেলিভারি চার্জ, পেমেন্ট ও Telegram নোটিফিকেশন কনফিগার করুন।"
      />
      <SettingsForm initial={settings} />
    </div>
  );
}
