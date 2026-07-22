require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { REST, Routes } = require("discord.js");

const commands = [];
const commandsPath = path.join(__dirname, "commands");
for (const file of fs.readdirSync(commandsPath).filter((f) => f.endsWith(".js"))) {
  const command = require(path.join(commandsPath, file));
  commands.push(command.data.toJSON());
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`🚀 ${commands.length} টা slash command deploy করা হচ্ছে...`);

    const route = process.env.GUILD_ID
      ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
      : Routes.applicationCommands(process.env.CLIENT_ID);

    await rest.put(route, { body: commands });

    console.log(
      process.env.GUILD_ID
        ? "✅ Guild-এ command deploy সফল হয়েছে (সাথে সাথে কাজ করবে)।"
        : "✅ Global command deploy সফল হয়েছে (সব server-এ ছড়াতে ~1 ঘণ্টা লাগতে পারে)।"
    );
  } catch (err) {
    console.error(err);
  }
})();
