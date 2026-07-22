const { SlashCommandBuilder } = require("discord.js");
const { buildQueueEmbed, buildControlRows } = require("../utils/nowPlayingUI");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("nowplaying")
    .setDescription("Show the now playing panel with controls"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });

    const embed = buildQueueEmbed(queue, interaction.guild);
    const rows = buildControlRows(queue);
    await interaction.reply({ embeds: [embed], components: rows });
  },
};
