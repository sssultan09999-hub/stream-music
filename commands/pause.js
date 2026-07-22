const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("pause")
    .setDescription("Pause the current song"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    if (queue.paused) return interaction.reply({ content: "⏸️ আগে থেকেই pause করা আছে।", ephemeral: true });
    queue.pause();
    await interaction.reply("⏸️ গান pause করা হয়েছে।");
  },
};
