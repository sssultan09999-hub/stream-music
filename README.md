# 🎵 LunaBot – Discord Music Bot

ছবির মতো UI সহ real-time Discord music bot — slash command দিয়ে গান play হয়, আর embed-এর নিচের button গুলো দিয়ে play/pause, skip, previous, loop, volume, favorite, shuffle, stop, filter, add — সব control করা যায়।

## ✨ Features
- `/play` – YouTube, Spotify, SoundCloud থেকে গান play (search বা সরাসরি লিংক)
- `/skip`, `/stop`, `/pause`, `/resume`, `/queue`, `/volume`, `/loop`, `/shuffle`, `/filter`, `/autoplay`, `/nowplaying`
- Now-playing panel-এ **৩ সারি button** (ছবির মতো):
  - Row 1: Resume ▶️ · Previous ⏮️ · Pause ⏸️ · Skip ⏭️ · Loop 🔁
  - Row 2: Volume ➖ 🔉 · Rewind ⏪ · Favorite 💚 · Forward ⏩ · Volume ➕ 🔊
  - Row 3: Autoplay 🎤 · Shuffle 🔀 · Stop ✖️ · Filter 🎛️ · Add ➕
- "Select a suggested song" dropdown (related songs) — গান শেষ হওয়ার আগেই পরের গান বেছে নাও
- Audio filters: bassboost, nightcore, vaporwave, 8D, karaoke
- Queue/permission-aware buttons (শুধু bot-এর voice channel-এ থাকা মানুষ control করতে পারবে)

## 🛠️ Setup

### ১. Discord Application বানাও
1. https://discord.com/developers/applications → **New Application**
2. **Bot** ট্যাবে গিয়ে **Reset Token** করে token কপি করো
3. Bot ট্যাবে নিচে **Privileged Gateway Intents** থেকে অন্তত `Server Members Intent` ও `Message Content Intent` চালু করো
4. **OAuth2 → URL Generator**: scope এ `bot` + `applications.commands` টিক দাও। Bot permissions এ `Connect`, `Speak`, `Send Messages`, `Embed Links`, `Use Slash Commands` টিক দিয়ে generate হওয়া লিংক দিয়ে bot-কে সার্ভারে invite করো।

### ২. Dependencies install করো
```bash
npm install
```
> ffmpeg আলাদা করে install করার দরকার নেই — `ffmpeg-static` প্যাকেজ সেটা handle করে।

### ৩. `.env` ফাইল বানাও
`.env.example` কে `.env` নামে কপি করে নিজের তথ্য বসাও:
```bash
cp .env.example .env
```
```
DISCORD_TOKEN=তোমার_বট_টোকেন
CLIENT_ID=তোমার_অ্যাপ্লিকেশন_আইডি
GUILD_ID=তোমার_টেস্ট_সার্ভার_আইডি   # (optional, test সার্ভারে সাথে সাথে command আসার জন্য)
```

### ৪. Slash command deploy করো
```bash
npm run deploy
```

### ৫. বট চালু করো
```bash
npm start
```

সফল হলে টার্মিনালে দেখাবে: `✅ LunaBot লগইন সফল হয়েছে: YourBot#0000`

## 🎮 ব্যবহার
1. Voice channel-এ join করো
2. `/play song: <নাম বা লিংক>` লিখে গান শুরু করো
3. Bot-এর পাঠানো embed-এর নিচের button গুলো দিয়ে control করো, অথবা `/skip`, `/pause` ইত্যাদি command ব্যবহার করো

## 📁 Project Structure
```
lunabot/
├── index.js              # Main entry, DisTube setup, event + interaction routing
├── deploy-commands.js     # Slash command registration script
├── config.js              # Bot branding/config
├── commands/               # প্রতিটা slash command
├── handlers/
│   └── buttonHandler.js   # সব button/select/modal-এর logic
└── utils/
    └── nowPlayingUI.js    # Embed + button rows + suggested-song dropdown builder
```

## ⚠️ নোট
- YouTube মাঝেমধ্যে bot detection দেখাতে পারে — `@distube/yt-dlp` প্লাগইন এটা handle করার চেষ্টা করে, তবু সমস্যা হলে `yt-dlp` বাইনারি আপডেট রাখতে হবে (`npx @distube/yt-dlp` স্বয়ংক্রিয়ভাবে ডাউনলোড করে নেয়)।
- Spotify link play করতে চাইলে `.env`-এ `SPOTIFY_CLIENT_ID` ও `SPOTIFY_CLIENT_SECRET` লাগবে (নাহলেও Spotify লিংক থেকে গানের নাম বের করে YouTube-এ খুঁজে বাজাবে)।
- একাধিক সার্ভারে (multi-guild) এটা এমনিতেই কাজ করবে, প্রতিটা guild-এর queue আলাদা থাকে।
