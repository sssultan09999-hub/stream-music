const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("play")
    .setDescription("Play a song from YouTube, Spotify, or SoundCloud")
    .addStringOption((opt) =>
      opt
        .setName("song")
        .setDescription("Song name or URL")
        .setRequired(true)
    ),
  async execute(interaction, client) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) {
      return interaction.reply({
        content: "❌ আগে একটা voice channel এ join করো।",
        ephemeral: true,
      });
    }

    const query = interaction.options.getString("song");
    await interaction.deferReply();

    try {
      await client.distube.play(voiceChannel, query, {
        member: interaction.member,
        textChannel: interaction.channel,
      });
      await interaction.editReply(`🔎 খুঁজছি: **${query}**...`);
      setTimeout(() => {
        interaction.deleteReply().catch(() => {});
      }, 3000);
    } catch (err) {
      console.error(err);
      await interaction.editReply("❌ গান play করতে সমস্যা হয়েছে। আবার চেষ্টা করো।");
    }
  },
};
