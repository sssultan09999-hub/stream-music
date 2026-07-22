const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("stop")
    .setDescription("Stop music and clear the queue"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    await client.distube.stop(interaction.guildId);
    await interaction.reply("⏹️ গান বন্ধ করা হয়েছে এবং queue clear করা হয়েছে।");
  },
};
