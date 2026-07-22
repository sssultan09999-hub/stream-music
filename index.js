require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { Client, GatewayIntentBits, Collection } = require("discord.js");
const { DisTube } = require("distube");
const ffmpegPath = require("ffmpeg-static");
const { YtDlpPlugin } = require("@distube/yt-dlp");
const { SpotifyPlugin } = require("@distube/spotify");
const { SoundCloudPlugin } = require("@distube/soundcloud");

const config = require("./config");
const {
  buildQueueEmbed,
  buildControlRows,
  buildSuggestedSongMenu,
} = require("./utils/nowPlayingUI");
const {
  handleButton,
  handleFilterSelect,
  handleAddModal,
  handleSuggestedSongSelect,
} = require("./handlers/buttonHandler");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

// ---- Load slash commands ----
const commandsPath = path.join(__dirname, "commands");
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith(".js"))) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.data.name, command);
}

// ---- DisTube (music engine) setup ----
client.distube = new DisTube(client, {
  emitNewSongOnly: true,
  emitAddSongWhenCreatingQueue: false,
  ffmpeg: {
    path: ffmpegPath,
  },
  plugins: [
    new SpotifyPlugin(),
    new SoundCloudPlugin(),
    new YtDlpPlugin({ update: false }),
  ],
});

// ---- DisTube events ----
client.distube
  .on("debug", (msg) => {
    if (process.env.DEBUG_DISTUBE) console.log("[DisTube debug]", msg);
  })
  .on("playSong", async (queue, song) => {
    console.log(`▶️ Playing: ${song.name} | duration: ${song.duration}s | url: ${song.url}`);
    const embed = buildQueueEmbed(queue, queue.textChannel?.guild);
    const rows = buildControlRows(queue);
    const suggestedRow = buildSuggestedSongMenu(song);
    const components = suggestedRow ? [suggestedRow, ...rows] : rows;

    queue.textChannel
      ?.send({ embeds: [embed], components })
      .then((msg) => (queue.lastControlMessage = msg))
      .catch(console.error);
  })
  .on("addSong", (queue, song) => {
    queue.textChannel
      ?.send(`✅ **${song.name}** - \`[${song.formattedDuration}]\` queue-তে যোগ করা হয়েছে!`)
      .catch(console.error);
  })
  .on("error", (channel, error) => {
    console.error(error);
    channel?.send(`❌ একটি সমস্যা হয়েছে: ${error?.message?.slice(0, 1900) || error}`).catch(() => {});
  })
  .on("empty", (channel) => {
    channel?.send("👋 Voice channel-এ কেউ নেই, তাই আমি বের হয়ে যাচ্ছি।").catch(() => {});
  })
  .on("finish", (queue) => {
    queue.textChannel?.send("✅ Queue শেষ! নতুন গান যোগ করতে `/play` ব্যবহার করো।").catch(() => {});
    if (queue.lastControlMessage) {
      const { ActionRowBuilder, ButtonBuilder, StringSelectMenuBuilder } = require("discord.js");
      const disabledRows = queue.lastControlMessage.components.map((row) => {
        const newRow = new ActionRowBuilder();
        for (const component of row.components) {
          if (component.type === 2) {
            newRow.addComponents(ButtonBuilder.from(component).setDisabled(true));
          } else {
            newRow.addComponents(StringSelectMenuBuilder.from(component).setDisabled(true));
          }
        }
        return newRow;
      });
      queue.lastControlMessage.edit({ components: disabledRows }).catch(() => {});
    }
  })
  .on("disconnect", (queue) => {
    queue.textChannel?.send("🔌 Voice channel থেকে disconnect হয়ে গেছি।").catch(() => {});
  });

// ---- Discord interaction routing ----
client.on("interactionCreate", async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      return command.execute(interaction, client);
    }

    if (interaction.isButton() && interaction.customId.startsWith("music_")) {
      return handleButton(interaction, client);
    }

    if (interaction.isStringSelectMenu() && interaction.customId === "music_filter_select") {
      return handleFilterSelect(interaction, client);
    }

    if (interaction.isStringSelectMenu() && interaction.customId === "music_suggested_select") {
      return handleSuggestedSongSelect(interaction, client);
    }

    if (interaction.isModalSubmit() && interaction.customId === "music_add_modal") {
      return handleAddModal(interaction, client);
    }
  } catch (err) {
    console.error("Interaction error:", err);
  }
});

client.once("clientReady", () => {
  console.log(`✅ ${config.BOT_NAME} লগইন সফল হয়েছে: ${client.user.tag}`);
  client.user.setActivity("🎵 /play দিয়ে গান শোনো", { type: 2 }); // type 2 = LISTENING
});

client.login(process.env.DISCORD_TOKEN);
