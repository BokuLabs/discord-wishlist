require('dotenv').config();

const http = require('http');
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  REST,
  Routes,
  SlashCommandBuilder,
  ActivityType
} = require('discord.js');

const db = require('./database');
const nlp = require('./nlp');

const TOKEN = process.env.BOT_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const PREFIX = process.env.PREFIX || '!';

if (!TOKEN || !CLIENT_ID) {
  console.error('BOT_TOKEN and CLIENT_ID are required. Please check your .env file.');
  process.exit(1);
}

if (process.env.PORT) {
  http
    .createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Boku Assistant is running.');
    })
    .listen(process.env.PORT, () => {
      console.log(`Health server is running on port ${process.env.PORT}`);
    });
}

const CATEGORY_EMOJI = {
  makanan: '🍜',
  cafe: '☕',
  wisata: '🌿',
  hotel: '🏨',
  belanja: '🛍️',
  hiburan: '🎭',
  lainnya: '📌'
};

const COLORS = {
  green: 0x2ecc71,
  blue: 0x3498db,
  red: 0xe74c3c,
  yellow: 0xf1c40f,
  purple: 0x9b59b6,
  gray: 0x95a5a6
};

function formatCategory(category) {
  return String(category || 'lainnya').charAt(0).toUpperCase() + String(category || 'lainnya').slice(1);
}

function formatDate(isoDate) {
  if (!isoDate) return '-';

  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(isoDate));
  } catch {
    return '-';
  }
}

function formatList(items, withId = true) {
  return items
    .map((item, index) => {
      const idText = withId ? ` \`ID:${item.id}\`` : '';
      return `${index + 1}. ${item.name}${idText}`;
    })
    .join('\n');
}

function buildHelpEmbed() {
  return new EmbedBuilder()
    .setColor(COLORS.purple)
    .setTitle('🤖 Boku Assistant — Help')
    .setDescription('A shared wishlist bot for food spots, cafés, travel ideas, hotels, and random plans.')
    .addFields(
      {
        name: 'Add Wishlist',
        value: [
          '`/tambah tempat:Sushi Hiro Bogor`',
          '`!tambah Cafe Braga Bandung`',
          '`pengen makan Gyukaku Blok M`',
          '`mau ke Kebun Raya Bogor`'
        ].join('\n')
      },
      {
        name: 'List Wishlist',
        value: [
          '`/list kota:Bogor`',
          '`!list Bogor`',
          '`wishlist Jakarta`',
          '`!semua`'
        ].join('\n')
      },
      {
        name: 'Manage Wishlist',
        value: [
          '`/cari keyword:sushi`',
          '`/random kota:Bandung`',
          '`/hapus id:3`',
          '`/edit id:3 nama:Sushi Tei PIK`'
        ].join('\n')
      },
      {
        name: 'Natural Chat',
        value: [
          '`pengen nasi padang di jakarta`',
          '`cobain cafe lucu di bandung`',
          '`mau wisata puncak bogor`',
          '`mau makan apa hari ini?`'
        ].join('\n')
      }
    )
    .setFooter({ text: 'Boku Assistant by BokuLabs • bokushops.com' });
}

function buildAddedEmbed(item) {
  return new EmbedBuilder()
    .setColor(COLORS.green)
    .setTitle('✅ Wishlist Added')
    .addFields(
      { name: 'City', value: item.city, inline: true },
      { name: 'Category', value: formatCategory(item.category), inline: true },
      { name: 'ID', value: String(item.id), inline: true },
      { name: 'Place', value: item.name, inline: false },
      { name: 'Added by', value: item.addedBy || '-', inline: true },
      { name: 'Date', value: formatDate(item.createdAt), inline: true }
    )
    .setFooter({ text: `Type ${PREFIX}semua to see all wishlists` });
}

function buildCityEmbed(city, items) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.blue)
    .setTitle(`📍 Wishlist ${city}`);

  if (!items.length) {
    return embed.setDescription(`No wishlist found for **${city}** yet.\nTry: \`${PREFIX}tambah Sushi Hiro ${city}\``);
  }

  const grouped = {};

  for (const item of items) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  }

  for (const [category, list] of Object.entries(grouped)) {
    const emoji = CATEGORY_EMOJI[category] || '📌';
    embed.addFields({
      name: `${emoji} ${formatCategory(category)}`,
      value: formatList(list, true)
    });
  }

  embed.setFooter({ text: `Total: ${items.length} wishlist in ${city}` });
  return embed;
}

function buildAllEmbed(items) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.purple)
    .setTitle('📌 All Wishlists');

  if (!items.length) {
    return embed.setDescription(`No wishlist yet.\nTry: \`${PREFIX}tambah Sushi Hiro Bogor\``);
  }

  const cityMap = {};

  for (const item of items) {
    if (!cityMap[item.city]) cityMap[item.city] = {};
    if (!cityMap[item.city][item.category]) cityMap[item.city][item.category] = [];
    cityMap[item.city][item.category].push(item);
  }

  for (const [city, categoryMap] of Object.entries(cityMap)) {
    let value = '';

    for (const [category, list] of Object.entries(categoryMap)) {
      const emoji = CATEGORY_EMOJI[category] || '📌';
      value += `${emoji} **${formatCategory(category)}**\n`;
      value += `${formatList(list, true)}\n\n`;
    }

    embed.addFields({
      name: `📍 ${city}`,
      value: value.trim()
    });
  }

  embed.setFooter({ text: `Total: ${items.length} wishlist from ${Object.keys(cityMap).length} city/cities` });
  return embed;
}

function buildSearchEmbed(keyword, items) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.blue)
    .setTitle(`🔍 Search: ${keyword}`);

  if (!items.length) {
    return embed.setDescription(`No result found for **${keyword}**.`);
  }

  embed.setDescription(
    items
      .map((item, index) => {
        return `${index + 1}. **${item.name}** — ${item.city} (${formatCategory(item.category)}) \`ID:${item.id}\``;
      })
      .join('\n')
  );

  embed.setFooter({ text: `${items.length} result(s) found` });
  return embed;
}

function buildRandomEmbed(item) {
  return new EmbedBuilder()
    .setColor(COLORS.red)
    .setTitle('🎲 Random Pick')
    .setDescription('Here is one idea for today.')
    .addFields(
      { name: 'Place', value: item.name, inline: false },
      { name: 'City', value: item.city, inline: true },
      { name: 'Category', value: formatCategory(item.category), inline: true },
      { name: 'ID', value: String(item.id), inline: true }
    )
    .setFooter({ text: `Type ${PREFIX}random for another pick` });
}

function buildCityListEmbed(cities) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.blue)
    .setTitle('📋 Available Cities');

  if (!cities.length) {
    return embed.setDescription(`No wishlist yet.\nTry: \`${PREFIX}tambah Sushi Hiro Bogor\``);
  }

  embed.setDescription(cities.map((city, index) => `${index + 1}. **${city}**`).join('\n'));
  embed.setFooter({ text: `Type ${PREFIX}list [city] to see the details` });

  return embed;
}

function parseDelete(text) {
  const match = text.match(/^hapus\s+(\d+)$/i);
  if (!match) return null;
  return Number(match[1]);
}

function parseEdit(text) {
  const match = text.match(/^edit\s+(\d+)\s+(.+)$/i);
  if (!match) return null;

  return {
    id: Number(match[1]),
    name: nlp.titleCase(match[2])
  };
}

async function handleWishlist(text, user, reply) {
  const raw = String(text || '').trim();
  const lower = raw.toLowerCase();

  if (!raw) {
    return reply(`Type \`${PREFIX}help\` for the guide.`);
  }

  if (lower === 'help' || lower === 'bantuan') {
    return reply({ embeds: [buildHelpEmbed()] });
  }

  const allTriggers = [
    'semua',
    'semua wishlist',
    'list semua',
    'wishlist semuanya',
    'tampilkan semua',
    'lihat semua',
    'all wishlist'
  ];

  if (allTriggers.some((trigger) => lower === trigger || lower.startsWith(`${trigger} `))) {
    return reply({ embeds: [buildAllEmbed(db.getAllItems())] });
  }

  const randomTriggers = [
    'random',
    'acak',
    'mau makan apa',
    'mau makan apa hari ini',
    'mau kemana',
    'rekomendasi',
    'rekomendasiin',
    'saran',
    'saran dong',
    'terserah',
    'pilihin'
  ];

  if (randomTriggers.some((trigger) => lower.startsWith(trigger) || lower.includes(trigger))) {
    const cleaned = lower
      .replace(/random|acak|mau makan apa( hari ini)?|mau kemana|rekomendasiin|rekomendasi|saran dong|saran|terserah|pilihin/gi, '')
      .trim();

    const city = cleaned ? nlp.detectCity(cleaned) || nlp.titleCase(cleaned) : null;
    const item = db.randomItem(city);

    if (!item) {
      return reply(city ? `No wishlist found for **${city}** yet.` : 'Wishlist is still empty.');
    }

    return reply({ embeds: [buildRandomEmbed(item)] });
  }

  const deleteId = parseDelete(lower);
  if (deleteId) {
    const ok = db.deleteItem(deleteId);
    return reply(ok ? `✅ Wishlist \`ID:${deleteId}\` deleted.` : `❌ Wishlist \`ID:${deleteId}\` not found.`);
  }

  const editData = parseEdit(raw);
  if (editData) {
    const item = db.editItem(editData.id, editData.name);
    return reply(item ? `✅ Wishlist \`ID:${editData.id}\` updated to **${item.name}**.` : `❌ Wishlist \`ID:${editData.id}\` not found.`);
  }

  if (/^(cari|search|find)\s+/i.test(lower)) {
    const keyword = raw.replace(/^(cari|search|find)\s+/i, '').trim();
    return reply({ embeds: [buildSearchEmbed(keyword, db.searchItems(keyword))] });
  }

  const listMatch = raw.match(/^(list|wishlist|lihat|tampilkan|daftar)\s*(.*)?$/i);
  if (listMatch) {
    const rest = String(listMatch[2] || '').trim();

    if (!rest) {
      return reply({ embeds: [buildCityListEmbed(db.getCities())] });
    }

    const city = nlp.detectCity(rest) || nlp.titleCase(rest);
    return reply({ embeds: [buildCityEmbed(city, db.getItemsByCity(city))] });
  }

  const city = nlp.detectCity(raw);

  if (!city) {
    return reply([
      'I could not detect the city yet.',
      '',
      'Try something like:',
      `• \`${PREFIX}tambah Sushi Hiro Bogor\``,
      '• `pengen makan Gyukaku Blok M`',
      '• `mau ke Cafe Braga Bandung`',
      '',
      `Type \`${PREFIX}help\` for the full guide.`
    ].join('\n'));
  }

  const category = nlp.detectCategory(raw);
  const name = nlp.extractName(raw, city);

  if (!name || name.length < 2) {
    return reply([
      'The place name is not clear yet.',
      '',
      'Try something like:',
      `• \`${PREFIX}tambah Sushi Hiro ${city}\``,
      `• \`cafe lucu di ${city}\``
    ].join('\n'));
  }

  const item = db.addItem(city, category, name, user);
  return reply({ embeds: [buildAddedEmbed(item)] });
}

const slashCommands = [
  new SlashCommandBuilder()
    .setName('tambah')
    .setDescription('Add a new wishlist item')
    .addStringOption((option) =>
      option
        .setName('tempat')
        .setDescription('Place name and city, for example: Sushi Hiro Bogor')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('list')
    .setDescription('Show wishlist by city or show available cities')
    .addStringOption((option) =>
      option
        .setName('kota')
        .setDescription('City name, for example: Bogor')
        .setRequired(false)
    ),
  new SlashCommandBuilder()
    .setName('semua')
    .setDescription('Show all wishlist items'),
  new SlashCommandBuilder()
    .setName('hapus')
    .setDescription('Delete a wishlist item by ID')
    .addIntegerOption((option) =>
      option
        .setName('id')
        .setDescription('Wishlist ID')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('edit')
    .setDescription('Edit a wishlist item by ID')
    .addIntegerOption((option) =>
      option
        .setName('id')
        .setDescription('Wishlist ID')
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName('nama')
        .setDescription('New wishlist name')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('cari')
    .setDescription('Search wishlist items')
    .addStringOption((option) =>
      option
        .setName('keyword')
        .setDescription('Search keyword')
        .setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('random')
    .setDescription('Pick a random wishlist item')
    .addStringOption((option) =>
      option
        .setName('kota')
        .setDescription('Optional city filter')
        .setRequired(false)
    ),
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show command guide')
].map((command) => command.toJSON());

async function registerSlashCommands() {
  const rest = new REST({ version: '10' }).setToken(TOKEN);

  try {
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: slashCommands });
    console.log('Slash commands registered.');
  } catch (error) {
    console.error('Failed to register slash commands:', error);
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    await interaction.deferReply();

    const reply = (response) => {
      if (typeof response === 'string') {
        return interaction.editReply({ content: response });
      }

      return interaction.editReply(response);
    };

    const user = interaction.user.username;
    const command = interaction.commandName;

    if (command === 'help') {
      return reply({ embeds: [buildHelpEmbed()] });
    }

    if (command === 'semua') {
      return reply({ embeds: [buildAllEmbed(db.getAllItems())] });
    }

    if (command === 'list') {
      const cityInput = interaction.options.getString('kota');

      if (!cityInput) {
        return reply({ embeds: [buildCityListEmbed(db.getCities())] });
      }

      const city = nlp.detectCity(cityInput) || nlp.titleCase(cityInput);
      return reply({ embeds: [buildCityEmbed(city, db.getItemsByCity(city))] });
    }

    if (command === 'tambah') {
      const place = interaction.options.getString('tempat');
      return handleWishlist(place, user, reply);
    }

    if (command === 'hapus') {
      const id = interaction.options.getInteger('id');
      const ok = db.deleteItem(id);
      return reply(ok ? `✅ Wishlist \`ID:${id}\` deleted.` : `❌ Wishlist \`ID:${id}\` not found.`);
    }

    if (command === 'edit') {
      const id = interaction.options.getInteger('id');
      const name = nlp.titleCase(interaction.options.getString('nama'));
      const item = db.editItem(id, name);
      return reply(item ? `✅ Wishlist \`ID:${id}\` updated to **${item.name}**.` : `❌ Wishlist \`ID:${id}\` not found.`);
    }

    if (command === 'cari') {
      const keyword = interaction.options.getString('keyword');
      return reply({ embeds: [buildSearchEmbed(keyword, db.searchItems(keyword))] });
    }

    if (command === 'random') {
      const cityInput = interaction.options.getString('kota');
      const city = cityInput ? nlp.detectCity(cityInput) || nlp.titleCase(cityInput) : null;
      const item = db.randomItem(city);

      if (!item) {
        return reply(city ? `No wishlist found for **${city}** yet.` : 'Wishlist is still empty.');
      }

      return reply({ embeds: [buildRandomEmbed(item)] });
    }
  } catch (error) {
    console.error('Slash command error:', error);

    if (interaction.deferred || interaction.replied) {
      return interaction.editReply('Something went wrong. Please try again.');
    }

    return interaction.reply('Something went wrong. Please try again.');
  }
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const content = message.content.trim();
  if (!content) return;

  const lower = content.toLowerCase();
  const reply = (response) => message.reply(typeof response === 'string' ? { content: response } : response);

  try {
    if (content.startsWith(PREFIX)) {
      const commandText = content.slice(PREFIX.length).trim();
      return handleWishlist(commandText, message.author.username, reply);
    }

    const naturalTriggers = [
      'pengen',
      'mau ke',
      'mau makan',
      'mau wisata',
      'mau belanja',
      'mau nginep',
      'ingin ke',
      'ingin makan',
      'ingin wisata',
      'cobain',
      'save',
      'simpan',
      'catat',
      'tambah',
      'tambahin',
      'wishlist',
      'list',
      'semua',
      'lihat',
      'tampilkan',
      'daftar',
      'cari',
      'search',
      'hapus',
      'edit',
      'random',
      'acak',
      'mau makan apa',
      'rekomendasi',
      'saran',
      'terserah',
      'bingung mau'
    ];

    const shouldHandle = naturalTriggers.some((trigger) => lower.startsWith(trigger));

    if (shouldHandle) {
      return handleWishlist(content, message.author.username, reply);
    }
  } catch (error) {
    console.error('Message error:', error);
    return reply('Something went wrong. Please try again.');
  }
});

client.once('ready', () => {
  console.log(`Boku Assistant is online as ${client.user.tag}`);
  client.user.setActivity('wishlist by BokuLabs', { type: ActivityType.Watching });
});

registerSlashCommands();
client.login(TOKEN);
