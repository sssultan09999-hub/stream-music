const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("filter")
    .setDescription("Apply an audio filter")
    .addStringOption((opt) =>
      opt
        .setName("name")
        .setDescription("Filter name")
        .setRequired(true)
        .addChoices(
          { name: "Bass Boost", value: "bassboost" },
          { name: "Nightcore", value: "nightcore" },
          { name: "Vaporwave", value: "vaporwave" },
          { name: "8D", value: "8D" },
          { name: "Karaoke", value: "karaoke" },
          { name: "Clear (remove all)", value: "clear" }
        )
    ),
  async execute(interaction, client) {
    const queue = client.distube.getQueue(interaction.guildId);
    if (!queue) return interaction.reply({ content: "❌ কোনো গান চলছে না।", ephemeral: true });
    const name = interaction.options.getString("name");

    if (name === "clear") {
      queue.filters.clear();
      return interaction.reply("🎛️ সব filter মুছে ফেলা হয়েছে।");
    }

    if (queue.filters.has(name)) {
      queue.filters.remove(name);
      await interaction.reply(`🎛️ Filter **${name}** বন্ধ করা হয়েছে।`);
    } else {
      queue.filters.add(name);
      await interaction.reply(`🎛️ Filter **${name}** চালু করা হয়েছে।`);
    }
  },
};
