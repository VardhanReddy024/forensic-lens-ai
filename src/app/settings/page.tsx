"use client";

import { useEffect, useState } from "react";
import { Save, Settings as SettingsIcon, ShieldCheck } from "lucide-react";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui";
import { getActivity, getSettings, saveSettings } from "@/lib/storage";
import type { ActivityItem, AppSettings } from "@/lib/types";

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettings(getSettings());
      setActivity(getActivity());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function update(next: AppSettings) {
    setSettings(next);
    saveSettings(next);
    setActivity(getActivity());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1200);
  }

  return (
    <AppShell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Settings</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Local demo preferences and recent activity.</p>
        </div>
        {saved && (
          <span className="glass flex items-center gap-2 rounded-xl px-4 py-2 text-sm text-[var(--accent2)]">
            <Save size={16} /> Saved locally
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
            <SettingsIcon size={18} className="text-[var(--accent)]" /> Workspace Preferences
          </h3>
          {settings && (
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[var(--muted)]">Default Officer Name</span>
                <input
                  value={settings.officerName}
                  onChange={(e) => update({ ...settings, officerName: e.target.value })}
                  className="w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-white placeholder-[var(--muted)] outline-none focus:border-[var(--accent)]"
                />
              </label>
              <Toggle
                label="Dark mode"
                description="Keep the competition demo in its polished dark presentation."
                checked={settings.darkMode}
                onChange={(checked) => update({ ...settings, darkMode: checked })}
              />
              <Toggle
                label="Compact mode"
                description="Store a preference for denser dashboard review sessions."
                checked={settings.compactMode}
                onChange={(checked) => update({ ...settings, compactMode: checked })}
              />
              <Toggle
                label="Auto-save reports"
                description="Persist generated AI reports in localStorage."
                checked={settings.autoSaveReports}
                onChange={(checked) => update({ ...settings, autoSaveReports: checked })}
              />
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
            <ShieldCheck size={18} className="text-[var(--accent2)]" /> Recent Activity
          </h3>
          {activity.length ? (
            <div className="space-y-2">
              {activity.slice(0, 8).map((item) => (
                <div key={item.id} className="rounded-xl bg-white/5 p-3">
                  <p className="text-sm text-white">{item.label}</p>
                  <p className="mt-1 text-xs text-[var(--muted)]">{new Date(item.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--muted)]">No local activity yet.</p>
          )}
        </Card>
      </div>
    </AppShell>
  );
}

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-xl bg-white/5 p-4">
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="mt-1 block text-xs text-[var(--muted)]">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-[#22d3ee]"
      />
    </label>
  );
}
