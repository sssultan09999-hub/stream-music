const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("skip")
    .setDescription("Skip the current song"),
  async execute(interaction, client) {
    try {
      const queue = client.distube.getQueue(interaction.guildId);
      if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
      const song = await client.distube.skip(interaction.guildId);
      await interaction.reply(`⏭️ Skipped! এখন বাজছে: **${song.name}**`);
    } catch (err) {
      await interaction.reply({ content: `❌ ${err.message || "স্কিপ করা যায়নি (এটাই শেষ গান হতে পারে)।"}`, ephemeral: true });
    }
  },
};
