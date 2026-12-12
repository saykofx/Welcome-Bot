export type Lang = "fr" | "en";

export type GuildSettings = {
  channelId: string | null;
  enabled: boolean;
  lang: Lang;
  title: string;
  subtitle: string;
  message: string;
  background: string;
};

export const defaults: GuildSettings = {
  channelId: null,
  enabled: true,
  lang: "en",
  title: "Welcome!",
  subtitle: "Glad to have you here",
  message: "Hey {user}, welcome to **{server}**!",
  background: "banner.jpg",
};

const dict = {
  fr: {
    channelSet: "Salon configuré sur {channel}.",
    textSet: "Message mis à jour.",
    titleSet: "Titre mis à jour.",
    subtitleSet: "Sous-titre mis à jour.",
    bgSet: "Image de fond mise à jour.",
    langSet: "Langue réglée sur français.",
    enabled: "Messages de bienvenue activés.",
    disabled: "Messages de bienvenue désactivés.",
    noChannel: "Aucun salon configuré. Utilise /config salon.",
    cardSubtitle: "Membre #{count}",
  },
  en: {
    channelSet: "Channel set to {channel}.",
    textSet: "Message updated.",
    titleSet: "Title updated.",
    subtitleSet: "Subtitle updated.",
    bgSet: "Background updated.",
    langSet: "Language set to English.",
    enabled: "Welcome messages enabled.",
    disabled: "Welcome messages disabled.",
    noChannel: "No channel configured. Use /config salon.",
    cardSubtitle: "Member #{count}",
  },
} as const;

export type Key = keyof typeof dict.fr;

export function t(lang: Lang, key: Key, vars: Record<string, string | number> = {}): string {
  let out: string = dict[lang][key];
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

export function applyVars(text: string, vars: Record<string, string | number>): string {
  let out = text;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

