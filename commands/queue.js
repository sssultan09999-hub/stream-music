const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const config = require("../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("queue")
    .setDescription("Show the current music queue"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ Queue খালি।", ephemeral: true });

    const list = queue.songs
      .slice(0, 15)
      .map(
        (song, i) =>
          `${i === 0 ? "🎶" : `${i}.`} **${song.name}** - \`${song.formattedDuration}\` (${song.user ? `<@${song.user.id}>` : "?"})`
      )
      .join("\n");

    const embed = new EmbedBuilder()
      .setColor(config.EMBED_COLOR)
      .setTitle(`📜 Queue - ${queue.songs.length} track(s)`)
      .setDescription(list)
      .setFooter({ text: `Volume: ${queue.volume} | Loop: ${["Off", "Song", "Queue"][queue.repeatMode]}` });

    await interaction.reply({ embeds: [embed] });
  },
};
