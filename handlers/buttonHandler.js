const { buildQueueEmbed, buildControlRows } = require("../utils/nowPlayingUI");

/**
 * Handles every button click coming from the now-playing control panel.
 */
async function handleButton(interaction, client) {
  const queue = client.distube.getQueue(interaction.guildId);

  if (!queue) {
    return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
  }

  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel || voiceChannel.id !== queue.voiceChannel?.id) {
    return interaction.reply({
      content: "❌ Bot যেই voice channel এ আছে, তুমি সেই channel এ থাকলেই control করতে পারবে।",
      ephemeral: true,
    });
  }

  try {
    switch (interaction.customId) {
      case "music_resume":
        queue.resume();
        break;

      case "music_pause":
        queue.pause();
        break;

      case "music_previous":
        if (queue.previousSongs.length > 0) {
          await client.distube.previous(interaction.guildId);
        } else {
          return interaction.reply({ content: "❌ আগের কোনো গান নেই।", ephemeral: true });
        }
        break;

      case "music_skip":
        if (queue.songs.length > 1) {
          await client.distube.skip(interaction.guildId);
        } else {
          return interaction.reply({ content: "❌ এটাই queue-তে শেষ গান।", ephemeral: true });
        }
        break;

      case "music_loop": {
        const next = (queue.repeatMode + 1) % 3;
        queue.setRepeatMode(next);
        break;
      }

      case "music_voldown":
        queue.setVolume(Math.max(0, queue.volume - 10));
        break;

      case "music_volup":
        queue.setVolume(Math.min(150, queue.volume + 10));
        break;

      case "music_rewind":
        await queue.seek(Math.max(0, queue.currentTime - 10));
        break;

      case "music_forward":
        await queue.seek(queue.currentTime + 10);
        break;

      case "music_favorite":
        // Simple acknowledgement; hook this up to your own "favorites" storage/DB if needed
        return interaction.reply({
          content: `💚 **${queue.songs[0].name}** পছন্দের তালিকায় যোগ করা হয়েছে!`,
          ephemeral: true,
        });

      case "music_autoplay": {
        const enabled = queue.toggleAutoplay();
        return interaction.reply({
          content: `🎤 Autoplay ${enabled ? "চালু" : "বন্ধ"} করা হয়েছে।`,
          ephemeral: true,
        });
      }

      case "music_shuffle":
        queue.shuffle();
        return interaction.reply({ content: "🔀 Queue shuffle করা হয়েছে।", ephemeral: true });

      case "music_stop":
        await client.distube.stop(interaction.guildId);
        return interaction.update({
          content: "⏹️ গান বন্ধ করা হয়েছে এবং queue clear করা হয়েছে।",
          embeds: [],
          components: [],
        });

      case "music_filter": {
        const { StringSelectMenuBuilder, ActionRowBuilder } = require("discord.js");
        const menu = new StringSelectMenuBuilder()
          .setCustomId("music_filter_select")
          .setPlaceholder("একটা filter বেছে নাও")
          .addOptions(
            { label: "Bass Boost", value: "bassboost", emoji: "🔊" },
            { label: "Nightcore", value: "nightcore", emoji: "⏫" },
            { label: "Vaporwave", value: "vaporwave", emoji: "🌊" },
            { label: "8D", value: "8D", emoji: "🎧" },
            { label: "Karaoke", value: "karaoke", emoji: "🎤" },
            { label: "Clear all filters", value: "clear", emoji: "❌" }
          );
        const row = new ActionRowBuilder().addComponents(menu);
        return interaction.reply({ content: "🎛️ Filter বেছে নাও:", components: [row], ephemeral: true });
      }

      case "music_add": {
        const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require("discord.js");
        const modal = new ModalBuilder().setCustomId("music_add_modal").setTitle("গান Queue-তে যোগ করো");
        const input = new TextInputBuilder()
          .setCustomId("song_query")
          .setLabel("গানের নাম বা URL দাও")
          .setStyle(TextInputStyle.Short)
          .setRequired(true);
        modal.addComponents(new ActionRowBuilder().addComponents(input));
        return interaction.showModal(modal);
      }

      default:
        return;
    }

    // Refresh the panel after most actions
    const embed = buildQueueEmbed(queue, interaction.guild);
    const rows = buildControlRows(queue);
    await interaction.update({ embeds: [embed], components: rows });
  } catch (err) {
    console.error("Button handler error:", err);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: "❌ কিছু একটা সমস্যা হয়েছে।", ephemeral: true }).catch(() => {});
    }
  }
}

/** Handles the filter select-menu (opened from the 🎛️ button) */
async function handleFilterSelect(interaction, client) {
  const queue = client.distube.getQueue(interaction.guildId);
  if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });

  const value = interaction.values[0];
  if (value === "clear") {
    queue.filters.clear();
    return interaction.update({ content: "🎛️ সব filter মুছে ফেলা হয়েছে।", components: [] });
  }
  if (queue.filters.has(value)) {
    queue.filters.remove(value);
    return interaction.update({ content: `🎛️ Filter **${value}** বন্ধ করা হয়েছে।`, components: [] });
  }
  queue.filters.add(value);
  return interaction.update({ content: `🎛️ Filter **${value}** চালু করা হয়েছে।`, components: [] });
}

/** Handles the "Add song" modal submit (opened from the ➕ button) */
async function handleAddModal(interaction, client) {
  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel) {
    return interaction.reply({ content: "❌ আগে voice channel এ join করো।", ephemeral: true });
  }
  const query = interaction.fields.getTextInputValue("song_query");
  await interaction.deferReply({ ephemeral: true });
  try {
    await client.distube.play(voiceChannel, query, {
      member: interaction.member,
      textChannel: interaction.channel,
    });
    await interaction.editReply(`✅ Queue-তে যোগ করা হয়েছে: **${query}**`);
  } catch (err) {
    console.error(err);
    await interaction.editReply("❌ যোগ করা যায়নি, আবার চেষ্টা করো।");
  }
}

/** Handles the "Select a suggested song" dropdown shown under the now-playing panel */
async function handleSuggestedSongSelect(interaction, client) {
  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel) {
    return interaction.reply({ content: "❌ আগে voice channel এ join করো।", ephemeral: true });
  }
  const query = interaction.values[0];
  await interaction.deferUpdate();
  try {
    await client.distube.play(voiceChannel, query, {
      member: interaction.member,
      textChannel: interaction.channel,
    });
  } catch (err) {
    console.error(err);
  }
}

module.exports = {
  handleButton,
  handleFilterSelect,
  handleAddModal,
  handleSuggestedSongSelect,
};
