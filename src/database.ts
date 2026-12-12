import { join } from "path";
import { defaults, type GuildSettings } from "./config";

const file = join(import.meta.dir, "..", "data", "settings.json");

let store: Record<string, GuildSettings> = {};

export async function loadSettings(): Promise<void> {
  try {
    const raw = await Bun.file(file).text();
    store = JSON.parse(raw);
  } catch {
    store = {};
  }
}

export async function saveSettings(): Promise<void> {
  await Bun.write(file, JSON.stringify(store, null, 2));
}

export function getGuild(id: string): GuildSettings {
  const existing = store[id];
  if (existing) return { ...defaults, ...existing };
  const fresh = { ...defaults };
  store[id] = fresh;
  return fresh;
}

export function patchGuild(id: string, patch: Partial<GuildSettings>): GuildSettings {
  const current = getGuild(id);
  const next = { ...current, ...patch };
  store[id] = next;
  void saveSettings();
  return next;
}
