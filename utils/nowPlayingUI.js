const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
} = require("discord.js");
const config = require("../config");

/**
 * Build the "Select a suggested song" dropdown, populated from DisTube's
 * related-song suggestions for the currently playing track.
 */
function buildSuggestedSongMenu(song) {
  const related = (song.related || []).slice(0, 25);
  if (related.length === 0) return null;

  const menu = new StringSelectMenuBuilder()
    .setCustomId("music_suggested_select")
    .setPlaceholder("Select a suggested song")
    .addOptions(
      related.map((r) => ({
        label: (r.name || "Unknown").slice(0, 100),
        description: r.formattedDuration ? `[ ${r.formattedDuration} ]` : undefined,
        value: r.url,
      }))
    );

  return new ActionRowBuilder().addComponents(menu);
}

/**
 * Build the "Now Playing / Queue" embed, styled like the reference screenshot.
 */
function buildQueueEmbed(queue, guild) {
  const song = queue.songs[0];
  const embed = new EmbedBuilder()
    .setColor(config.EMBED_COLOR)
    .setAuthor({
      name: `${queue.songs.length} track${queue.songs.length > 1 ? "s" : ""} in queue`,
    })
    .setDescription(
      `🎵 **[${song.name}](${song.url})** - \`[ ${song.formattedDuration} ]\`\n` +
        `*Requested by -* ${song.user ? `<@${song.user.id}>` : "Unknown"}`
    )
    .setThumbnail(song.thumbnail || null)
    .setFooter({
      text: `🔊 Volume: ${queue.volume}`,
    });

  return embed;
}

/**
 * Build the 3 rows of control buttons, matching the reference image layout.
 */
function buildControlRows(queue) {
  const isPaused = queue?.paused;
  const loopMode = queue?.repeatMode ?? 0; // 0 off, 1 song, 2 queue
  const isAutoplay = queue?.autoplay;

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("music_resume")
      .setEmoji("▶️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(!isPaused),
    new ButtonBuilder()
      .setCustomId("music_previous")
      .setEmoji("⏮️")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_pause")
      .setEmoji("⏸️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(isPaused),
    new ButtonBuilder()
      .setCustomId("music_skip")
      .setEmoji("⏭️")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_loop")
      .setEmoji("🔁")
      .setStyle(loopMode !== 0 ? ButtonStyle.Success : ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("music_voldown")
      .setEmoji("🔉")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_rewind")
      .setEmoji("⏪")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_favorite")
      .setEmoji("💚")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_forward")
      .setEmoji("⏩")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_volup")
      .setEmoji("🔊")
      .setStyle(ButtonStyle.Secondary)
  );

  const row3 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("music_autoplay")
      .setEmoji("🎤")
      .setStyle(isAutoplay ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_shuffle")
      .setEmoji("🔀")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_stop")
      .setEmoji("✖️")
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId("music_filter")
      .setEmoji("🎛️")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("music_add")
      .setEmoji("➕")
      .setStyle(ButtonStyle.Secondary)
  );

  return [row1, row2, row3];
}

module.exports = { buildQueueEmbed, buildControlRows, buildSuggestedSongMenu };
