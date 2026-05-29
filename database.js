const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DIR, 'wishlist.json');

function ensureDatabase() {
  if (!fs.existsSync(DIR)) {
    fs.mkdirSync(DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(
      DB_PATH,
      JSON.stringify({ items: [], lastId: 0 }, null, 2),
      'utf8'
    );
  }
}

function readDatabase() {
  ensureDatabase();

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    if (!parsed.items || !Array.isArray(parsed.items)) {
      return { items: [], lastId: 0 };
    }

    return parsed;
  } catch {
    return { items: [], lastId: 0 };
  }
}

function writeDatabase(data) {
  ensureDatabase();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function addItem(city, category, name, user) {
  const data = readDatabase();

  data.lastId += 1;

  const item = {
    id: data.lastId,
    city,
    category,
    name,
    addedBy: user || 'Unknown',
    createdAt: new Date().toISOString()
  };

  data.items.push(item);
  writeDatabase(data);

  return item;
}

function getAllItems() {
  return readDatabase().items;
}

function getItemsByCity(city) {
  const target = normalizeText(city);
  return getAllItems().filter((item) => normalizeText(item.city) === target);
}

function deleteItem(id) {
  const data = readDatabase();
  const itemId = Number(id);
  const before = data.items.length;

  data.items = data.items.filter((item) => Number(item.id) !== itemId);
  writeDatabase(data);

  return before !== data.items.length;
}

function editItem(id, newName) {
  const data = readDatabase();
  const item = data.items.find((entry) => Number(entry.id) === Number(id));

  if (!item) return null;

  item.name = String(newName || '').trim();
  writeDatabase(data);

  return item;
}

function searchItems(keyword) {
  const query = normalizeText(keyword);

  if (!query) return [];

  return getAllItems().filter((item) => {
    return (
      normalizeText(item.name).includes(query) ||
      normalizeText(item.city).includes(query) ||
      normalizeText(item.category).includes(query)
    );
  });
}

function randomItem(city) {
  let items = getAllItems();

  if (city) {
    const target = normalizeText(city);
    items = items.filter((item) => normalizeText(item.city) === target);
  }

  if (!items.length) return null;

  return items[Math.floor(Math.random() * items.length)];
}

function getCities() {
  const cities = getAllItems().map((item) => item.city);
  return [...new Set(cities)].sort((a, b) => a.localeCompare(b));
}

module.exports = {
  addItem,
  getAllItems,
  getItemsByCity,
  deleteItem,
  editItem,
  searchItems,
  randomItem,
  getCities
};
