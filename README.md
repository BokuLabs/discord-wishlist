# Bot Discord Assistant

A friendly Discord wishlist bot by **BokuLabs**.

Bot Discord Assistant helps couples, friends, or private communities save shared wishlists directly from Discord chat. It can store food spots, cafés, travel plans, hotels, and random ideas, then organize them by city.

## Features

* Save wishlist items from casual Indonesian chat
* Group wishlist by city
* Show all wishlists
* Search wishlist items
* Edit and delete items
* Random recommendation
* Slash commands and prefix commands
* Local JSON database
* No SQLite or external database required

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

## Requirements

* Node.js 18 or newer
* Discord bot token
* Discord application/client ID

## Installation

Clone this repository:

```bash
git clone https://github.com/BokuLabs/discord-wishlist.git
cd discord-wishlist
npm install
```

Create `.env` file:

```env
BOT_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_discord_application_id_here
PREFIX=!
```

Start the bot:

```bash
npm start
```

## Discord Bot Setup

1. Open Discord Developer Portal
2. Create a new application
3. Open the Bot menu and create a bot
4. Copy the bot token
5. Open OAuth2 URL Generator
6. Select these scopes:

```text
bot
applications.commands
```

7. Select these permissions:

```text
View Channels
Send Messages
Read Message History
Use Slash Commands
Embed Links
```

8. Invite the bot to your server
9. Enable this intent in the Bot menu:

```text
Message Content Intent
```

## Data Storage

Wishlist data is saved locally in:

```text
data/wishlist.json
```

This file is ignored by Git, so private wishlist data will not be uploaded to GitHub.

## Run 24/7 on VPS

Install PM2:

```bash
npm install -g pm2
pm2 start app.js --name discord-wishlist
pm2 save
pm2 startup
```

Check logs:

```bash
pm2 logs discord-wishlist
```

Restart bot:

```bash
pm2 restart discord-wishlist
```

## License

MIT License

Built by **BokuLabs**
https://bokushops.com
