const { SlashCommandBuilder } = require("discord.js");
const config = require("../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("volume")
    .setDescription("Set the playback volume (0-150)")
    .addIntegerOption((opt) =>
      opt.setName("level").setDescription("Volume level").setRequired(true).setMinValue(0).setMaxValue(config.MAX_VOLUME)
    ),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    const level = interaction.options.getInteger("level");
    queue.setVolume(level);
    await interaction.reply(`🔊 Volume সেট করা হয়েছে: **${level}**`);
  },
};
