import type { GuildMember } from "discord.js";
import { AttachmentBuilder } from "discord.js";
import { getGuild } from "./database";
import { buildCard } from "./welcomeCard";
import { applyVars } from "./config";

export async function handleJoin(member: GuildMember): Promise<void> {
  const settings = getGuild(member.guild.id);
  if (!settings.enabled) return;
  if (!settings.channelId) return;

  const channel = await member.guild.channels.fetch(settings.channelId).catch(() => null);
  if (!channel || !channel.isTextBased() || !("send" in channel)) return;

  const name = member.user.username;
  const avatarUrl = member.user.displayAvatarURL({ extension: "png", size: 256 });
  const count = member.guild.memberCount;
  const server = member.guild.name;

  const card = await buildCard({
    name,
    avatarUrl,
    count,
    server,
    title: applyVars(settings.title, { user: name, server, count }),
    subtitle: applyVars(settings.subtitle, { user: name, server, count }),
    background: settings.background,
    lang: settings.lang,
  });

  const file = new AttachmentBuilder(card, { name: "welcome.png" });
  const content = applyVars(settings.message, {
    user: `<@${member.id}>`,
    server,
    count,
  });

  await channel.send({ content, files: [file] });
}
