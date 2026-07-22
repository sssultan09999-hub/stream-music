const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("shuffle")
    .setDescription("Shuffle the current queue"),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    queue.shuffle();
    await interaction.reply("🔀 Queue shuffle করা হয়েছে।");
  },
};
