const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("loop")
    .setDescription("Set loop mode")
    .addStringOption((opt) =>
      opt
        .setName("mode")
        .setDescription("Loop mode")
        .setRequired(true)
        .addChoices(
          { name: "Off", value: "0" },
          { name: "Song", value: "1" },
          { name: "Queue", value: "2" }
        )
    ),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    const mode = parseInt(interaction.options.getString("mode"));
    queue.setRepeatMode(mode);
    const labels = ["🔁 Loop বন্ধ করা হয়েছে", "🔂 এই গানটি loop হবে", "🔁 পুরো Queue loop হবে"];
    await interaction.reply(labels[mode]);
  },
};
