const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;
const GUILD_ID = process.env.DISCORD_GUILD_ID; // Optional, for instant guild command updates

if (!TOKEN || !CLIENT_ID) {
  console.error("Missing DISCORD_TOKEN or DISCORD_CLIENT_ID environment variable.");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const commands = [
  new SlashCommandBuilder()
    .setName("plugin")
    .setDescription("Show the server's installed plugins."),
  new SlashCommandBuilder()
    .setName("resources")
    .setDescription("Show the server's installed resource packs."),
  new SlashCommandBuilder()
    .setName("datapacks")
    .setDescription("Show the server's installed datapacks."),
  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show this bot's commands.")
].map(command => command.toJSON());

function loadList(filename) {
  const filePath = path.join(__dirname, filename);
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (!Array.isArray(parsed)) throw new Error("The file must contain a JSON array.");
    return parsed.filter(item => item && typeof item.name === "string" && item.name.trim());
  } catch (error) {
    console.error(`Could not read ${filename}:`, error.message);
    return [];
  }
}

function makePages(type, items) {
  const category = {
    plugin: { label: "Installed Plugins", emoji: "🧩", color: 0x5865F2, file: "plugins.json" },
    resources: { label: "Installed Resource Packs", emoji: "🎨", color: 0x2ECC71, file: "resources.json" },
    datapacks: { label: "Installed Datapacks", emoji: "📦", color: 0xF1C40F, file: "datapacks.json" }
  }[type];
  const { label, emoji, color, file } = category;
  const pageSize = 10;
  const pages = [];

  if (items.length === 0) {
    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(`${emoji} ${label}`)
      .setDescription(
        type === "plugin"
          ? "No plugins have been added to the bot's list yet."
          : type === "resources"
            ? "No resource packs have been added to the bot's list yet."
            : "No datapacks have been added to the bot's list yet."
      )
      .addFields({
        name: "How to update this list",
        value: type === "plugin"
          ? "Add plugin entries to `plugins.json`, then restart or redeploy the bot."
          : type === "resources"
            ? "Add resource pack entries to `resources.json`, then restart or redeploy the bot."
            : "Add datapack entries to `datapacks.json`, then restart or redeploy the bot."
      })
      .setFooter({ text: "Minecraft Server Info • v1.1.0" });
    return [embed];
  }

  for (let i = 0; i < items.length; i += pageSize) {
    const chunk = items.slice(i, i + pageSize);
    const pageNumber = Math.floor(i / pageSize) + 1;
    const totalPages = Math.ceil(items.length / pageSize);

    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(`${emoji} ${label}`)
      .setDescription(`Showing **${i + 1}–${i + chunk.length}** of **${items.length}** entries.`)
      .setFooter({ text: `Page ${pageNumber}/${totalPages} • Minecraft Server Info v1.1.0` });

    for (const item of chunk) {
      const details = [];
      if (item.version) details.push(`**Version:** ${item.version}`);
      if (item.description) details.push(item.description);
      if (item.author) details.push(`**By:** ${item.author}`);
      if (item.url) details.push(`[More information](${item.url})`);

      embed.addFields({
        name: item.name.slice(0, 256),
        value: (details.join("\n") || "No additional information provided.").slice(0, 1024),
        inline: false
      });
    }
    pages.push(embed);
  }
  return pages;
}

function makeButtons(page, totalPages, ownerId, type) {
  if (totalPages <= 1) return [];
  return [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`${type}:${ownerId}:previous`)
        .setLabel("Previous")
        .setStyle(ButtonStyle.Secondary)
        .setEmoji("◀️")
        .setDisabled(page === 0),
      new ButtonBuilder()
        .setCustomId(`${type}:${ownerId}:next`)
        .setLabel("Next")
        .setStyle(ButtonStyle.Primary)
        .setEmoji("▶️")
        .setDisabled(page === totalPages - 1)
    )
  ];
}

async function showList(interaction, type) {
  const filename = type === "plugin"
    ? "plugins.json"
    : type === "resources"
      ? "resources.json"
      : "datapacks.json";
  const items = loadList(filename);
  const pages = makePages(type, items);
  let currentPage = 0;

  const message = await interaction.reply({
    embeds: [pages[currentPage]],
    components: makeButtons(currentPage, pages.length, interaction.user.id, type),
    fetchReply: true
  });

  if (pages.length <= 1) return;

  const collector = message.createMessageComponentCollector({
    time: 120000,
    filter: buttonInteraction =>
      buttonInteraction.user.id === interaction.user.id &&
      buttonInteraction.customId.startsWith(`${type}:${interaction.user.id}:`)
  });

  collector.on("collect", async buttonInteraction => {
    if (buttonInteraction.customId.endsWith(":next")) currentPage++;
    if (buttonInteraction.customId.endsWith(":previous")) currentPage--;

    await buttonInteraction.update({
      embeds: [pages[currentPage]],
      components: makeButtons(currentPage, pages.length, interaction.user.id, type)
    });
  });

  collector.on("end", async () => {
    try {
      await message.edit({ components: [] });
    } catch (_) {}
  });
}

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(TOKEN);
  const route = GUILD_ID
    ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
    : Routes.applicationCommands(CLIENT_ID);

  await rest.put(route, { body: commands });
  console.log(GUILD_ID
    ? `Registered slash commands in guild ${GUILD_ID}.`
    : "Registered global slash commands. They may take a little while to appear.");
}

client.once("ready", async () => {
  console.log(`Logged in as ${client.user.tag}`);
  try {
    await registerCommands();
  } catch (error) {
    console.error("Slash-command registration failed:", error);
  }
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === "plugin") {
      await showList(interaction, "plugin");
    } else if (interaction.commandName === "resources") {
      await showList(interaction, "resources");
    } else if (interaction.commandName === "datapacks") {
      await showList(interaction, "datapacks");
    } else if (interaction.commandName === "help") {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle("📚 Minecraft Server Info Bot")
        .setDescription("Use these commands to view the server's information.")
        .addFields(
          { name: "/plugin", value: "Displays the installed plugin list.", inline: true },
          { name: "/resources", value: "Displays the installed resource pack list.", inline: true },
          { name: "/datapacks", value: "Displays the installed datapack list.", inline: true },
          { name: "Updating the lists", value: "Edit `plugins.json`, `resources.json`, or `datapacks.json` in the bot's GitHub repository, then redeploy." }
        )
        .setFooter({ text: "Version 1.1.0" });
      await interaction.reply({ embeds: [embed] });
    }
  } catch (error) {
    console.error("Command error:", error);
    const message = { content: "Something went wrong while loading that list. Check the bot logs and JSON files.", ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(message).catch(() => {});
    } else {
      await interaction.reply(message).catch(() => {});
    }
  }
});

client.login(TOKEN);
