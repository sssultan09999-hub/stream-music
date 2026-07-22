const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("autoplay")
    .setDescription("Toggle autoplay (auto-suggest next songs when queue ends)"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    const enabled = queue.toggleAutoplay();
    await interaction.reply(`🎤 Autoplay ${enabled ? "চালু" : "বন্ধ"} করা হয়েছে।`);
  },
};
