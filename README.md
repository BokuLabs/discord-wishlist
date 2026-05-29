# Discord Wishlist

A simple Discord wishlist bot by BokuLabs.

This bot is made for couples, friends, or small communities who want to save food spots, cafés, travel ideas, hotels, and random plans in one shared place.

It supports normal Discord commands and casual Indonesian chat.

## Features

- Save wishlist items from normal chat
- Group wishlist by city
- Show all wishlist items
- Search wishlist items
- Edit and delete items
- Random recommendation
- Local JSON database
- No SQLite or external database required

## Requirements

- Node.js 18 or newer
- A Discord bot token
- Discord application/client ID

## Discord Bot Setup

1. Open the Discord Developer Portal.
2. Create a new application.
3. Open the **Bot** menu and create a bot.
4. Copy the bot token.
5. Open **OAuth2 > URL Generator**.
6. Select these scopes:

```text
bot
applications.commands
```

7. Select these bot permissions:

```text
View Channels
Send Messages
Read Message History
Use Slash Commands
Embed Links
```

8. Open the generated URL and invite the bot to your server.
9. In the **Bot** menu, enable:

```text
Message Content Intent
```

## Installation

Clone this repository:

```bash
git clone https://github.com/BokuLabs/discord-wishlist.git
cd discord-wishlist
npm install
```

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
BOT_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_discord_application_id_here
PREFIX=!
```

Start the bot:

```bash
npm start
```

## Commands

```text
!help
!tambah Sushi Hiro Bogor
!list Bogor
!semua
!cari sushi
!random
!hapus 3
!edit 3 Sushi Tei PIK
```

Slash commands are also available:

```text
/help
/tambah
/list
/semua
/cari
/random
/hapus
/edit
```

## Natural Chat Examples

```text
pengen makan sushi hiro bogor
mau ke cafe braga bandung
wisata puncak bogor
mau makan apa hari ini?
semua wishlist
wishlist jakarta
```

## Data Storage

Wishlist data is saved locally in:

```text
data/wishlist.json
```

This file is ignored by Git, so your private wishlist data will not be uploaded to GitHub.

## Run 24/7 on a VPS

Install PM2:

```bash
npm install -g pm2
```

Start the bot:

```bash
pm2 start app.js --name discord-wishlist
pm2 save
pm2 startup
```

Check logs:

```bash
pm2 logs discord-wishlist
```

Restart:

```bash
pm2 restart discord-wishlist
```

## Project Structure

```text
discord-wishlist/
├── app.js
├── database.js
├── nlp.js
├── package.json
├── .env.example
├── .gitignore
├── LICENSE
├── README.md
└── data/
    └── .gitkeep
```

## License

MIT License

Built by BokuLabs  
https://bokushops.com
