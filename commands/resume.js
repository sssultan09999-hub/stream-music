const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("resume")
    .setDescription("Resume the paused song"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    if (!queue.paused) return interaction.reply({ content: "▶️ আগে থেকেই চলছে।", ephemeral: true });
    queue.resume();
    await interaction.reply("▶️ গান আবার চালু করা হয়েছে।");
  },
};
