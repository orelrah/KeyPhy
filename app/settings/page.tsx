"use client";

import { Card } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { storageKeys } from "@/lib/constants";
import { defaultSettings } from "@/data/mock/settings";

export default function SettingsPage() {
  const [settings, setSettings] = useLocalStorage(storageKeys.settings, defaultSettings);

  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Settings</p>
        <h1 className="mt-2 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)]">Assistant, voice, and founder preferences</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
          Preferences persist locally for now and create a clean boundary for future account-level settings and source integrations.
        </p>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <Card className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-strong)]">Assistant voice</p>
              <p className="text-sm text-[var(--text-soft)]">Allow voice interaction and microphone-driven capture.</p>
            </div>
            <Toggle checked={settings.assistant.voiceEnabled} onCheckedChange={(checked) => setSettings((current) => ({ ...current, assistant: { ...current.assistant, voiceEnabled: checked } }))} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-strong)]">Autoplay voice placeholder</p>
              <p className="text-sm text-[var(--text-soft)]">Reserved for future TTS and podcast output.</p>
            </div>
            <Toggle checked={settings.assistant.autoplayVoicePlaceholder} onCheckedChange={(checked) => setSettings((current) => ({ ...current, assistant: { ...current.assistant, autoplayVoicePlaceholder: checked } }))} />
          </div>
          <label className="block space-y-2 text-sm text-[var(--text-soft)]">
            <span>Briefing tone</span>
            <select className="h-12 w-full rounded-2xl border border-white/70 bg-white/80 px-4 text-sm text-[var(--text-strong)]" value={settings.assistant.briefingTone} onChange={(event) => setSettings((current) => ({ ...current, assistant: { ...current.assistant, briefingTone: event.target.value as typeof current.assistant.briefingTone } }))}>
              <option value="executive">Executive</option>
              <option value="strategic">Strategic</option>
              <option value="scientific">Scientific</option>
            </select>
          </label>
          <label className="block space-y-2 text-sm text-[var(--text-soft)]">
            <span>Transcription language</span>
            <input className="h-12 w-full rounded-2xl border border-white/70 bg-white/80 px-4 text-sm text-[var(--text-strong)]" value={settings.transcriptionLanguage} onChange={(event) => setSettings((current) => ({ ...current, transcriptionLanguage: event.target.value }))} />
          </label>
        </Card>
        <Card className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-strong)]">Briefing ready notifications</p>
              <p className="text-sm text-[var(--text-soft)]">Founder briefing completion alerts.</p>
            </div>
            <Toggle checked={settings.notifications.briefingReady} onCheckedChange={(checked) => setSettings((current) => ({ ...current, notifications: { ...current.notifications, briefingReady: checked } }))} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-strong)]">Priority alerts</p>
              <p className="text-sm text-[var(--text-soft)]">Keep time-sensitive execution visible.</p>
            </div>
            <Toggle checked={settings.notifications.priorityAlerts} onCheckedChange={(checked) => setSettings((current) => ({ ...current, notifications: { ...current.notifications, priorityAlerts: checked } }))} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-strong)]">Opportunity watch</p>
              <p className="text-sm text-[var(--text-soft)]">Track grants, partnerships, and strategic windows.</p>
            </div>
            <Toggle checked={settings.notifications.opportunityWatch} onCheckedChange={(checked) => setSettings((current) => ({ ...current, notifications: { ...current.notifications, opportunityWatch: checked } }))} />
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--text-strong)]">Tracked topics</p>
            <div className="mt-4 space-y-3">
              {settings.topics.map((topic) => (
                <label className="flex items-center justify-between gap-4 rounded-[20px] border border-white/65 bg-white/60 px-4 py-3" key={topic.id}>
                  <span className="text-sm text-[var(--text-soft)]">{topic.label}</span>
                  <Toggle checked={topic.active} onCheckedChange={(checked) => setSettings((current) => ({ ...current, topics: current.topics.map((item) => (item.id === topic.id ? { ...item, active: checked } : item)) }))} />
                </label>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <Card className="p-5">
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Future integrations</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4 text-sm text-[var(--text-soft)]">FDA data source placeholder</div>
          <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4 text-sm text-[var(--text-soft)]">Paper feed connector placeholder</div>
          <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4 text-sm text-[var(--text-soft)]">Partner intelligence connector placeholder</div>
        </div>
      </Card>
    </div>
  );
}
