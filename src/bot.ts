import { Client, GatewayIntentBits, Events, REST, Routes, SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import { loadSettings, saveSettings, getGuild, patchGuild } from "./database";
import { buildCard } from "./welcomeCard";
import { t } from "./config";
import { bindEvents } from "./events";

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

const cmd = new SlashCommandBuilder()
  .setName("config")
  .setDescription("Configure the welcome bot")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addSubcommand((s) =>
    s
      .setName("salon")
      .setDescription("Set the welcome channel")
      .addChannelOption((o) =>
        o.setName("channel").setDescription("Channel").setRequired(true),
      ),
  )
  .addSubcommand((s) =>
    s
      .setName("texte")
      .setDescription("Welcome message text ( {user} {server} {count} )")
      .addStringOption((o) =>
        o.setName("message").setDescription("The message").setRequired(true),
      ),
  )
  .addSubcommand((s) =>
    s
      .setName("titre")
      .setDescription("Text shown on the card")
      .addStringOption((o) =>
        o.setName("valeur").setDescription("Title on the card").setRequired(true),
      ),
  )
  .addSubcommand((s) =>
    s
      .setName("sous-titre")
      .setDescription("Small text under the title on the card")
      .addStringOption((o) =>
        o.setName("valeur").setDescription("Subtitle").setRequired(true),
      ),
  )
  .addSubcommand((s) =>
    s
      .setName("image")
      .setDescription("Background image (URL or file name from assets/backgrounds)")
      .addStringOption((o) =>
        o.setName("fond").setDescription("URL or file name").setRequired(true),
      ),
  )
  .addSubcommand((s) =>
    s
      .setName("langue")
      .setDescription("Language")
      .addStringOption((o) =>
        o
          .setName("choix")
          .setDescription("fr or en")
          .setRequired(true)
          .addChoices({ name: "Français", value: "fr" }, { name: "English", value: "en" }),
      ),
  )
  .addSubcommand((s) =>
    s
      .setName("activer")
      .setDescription("Enable or disable welcome messages")
      .addBooleanOption((o) =>
        o.setName("etat").setDescription("on/off").setRequired(true),
      ),
  )
  .addSubcommand((s) =>
    s.setName("apercu").setDescription("Preview the welcome card"),
  )
  .addSubcommand((s) => s.setName("voir").setDescription("Show current config"));

client.once(Events.ClientReady, async (c) => {
  await loadSettings();
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN!);
  await rest.put(Routes.applicationCommands(c.user.id), { body: [cmd.toJSON()] });
  console.log(`logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "config") return;
  if (!interaction.guildId) return;

  const sub = interaction.options.getSubcommand();
  const g = getGuild(interaction.guildId);
  const lang = g.lang;

  if (sub === "salon") {
    const channel = interaction.options.getChannel("channel", true);
    patchGuild(interaction.guildId, { channelId: channel.id });
    await interaction.reply({ content: t(lang, "channelSet", { channel: `<#${channel.id}>` }), ephemeral: true });
    return;
  }

  if (sub === "texte") {
    const message = interaction.options.getString("message", true);
    patchGuild(interaction.guildId, { message });
    await interaction.reply({ content: t(lang, "textSet"), ephemeral: true });
    return;
  }

  if (sub === "titre") {
    const valeur = interaction.options.getString("valeur", true);
    patchGuild(interaction.guildId, { title: valeur });
    await interaction.reply({ content: t(lang, "titleSet"), ephemeral: true });
    return;
  }

  if (sub === "sous-titre") {
    const valeur = interaction.options.getString("valeur", true);
    patchGuild(interaction.guildId, { subtitle: valeur });
    await interaction.reply({ content: t(lang, "subtitleSet"), ephemeral: true });
    return;
  }

  if (sub === "image") {
    const fond = interaction.options.getString("fond", true);
    patchGuild(interaction.guildId, { background: fond });
    await interaction.reply({ content: t(lang, "bgSet"), ephemeral: true });
    return;
  }

  if (sub === "langue") {
    const choix = interaction.options.getString("choix", true) as "fr" | "en";
    patchGuild(interaction.guildId, { lang: choix });
    await interaction.reply({ content: t(choix, "langSet"), ephemeral: true });
    return;
  }

  if (sub === "activer") {
    const etat = interaction.options.getBoolean("etat", true);
    patchGuild(interaction.guildId, { enabled: etat });
    await interaction.reply({ content: t(lang, etat ? "enabled" : "disabled"), ephemeral: true });
    return;
  }

  if (sub === "apercu") {
    await interaction.deferReply({ ephemeral: true });
    const name = interaction.user.username;
    const avatar = interaction.user.displayAvatarURL({ extension: "png", size: 256 });
    const count = interaction.guild?.memberCount ?? 0;
    const server = interaction.guild?.name ?? "server";
    const card = await buildCard({
      name,
      avatarUrl: avatar,
      count,
      server,
      title: g.title,
      subtitle: g.subtitle,
      background: g.background,
      lang,
    });
    await interaction.editReply({ files: [{ attachment: card, name: "welcome.png" }] });
    return;
  }

  if (sub === "voir") {
    const lines = [
      `lang: ${g.lang}`,
      `enabled: ${g.enabled}`,
      `channel: ${g.channelId ? `<#${g.channelId}>` : "-"}`,
      `title: ${g.title}`,
      `subtitle: ${g.subtitle}`,
      `background: ${g.background}`,
      `message: ${g.message}`,
    ];
    await interaction.reply({ content: "```\n" + lines.join("\n") + "\n```", ephemeral: true });
    return;
  }
});

bindEvents(client);

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("missing DISCORD_TOKEN in .env");
  process.exit(1);
}

await saveSettings();
client.login(token);
