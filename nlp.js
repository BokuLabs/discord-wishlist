const AREA_TO_CITY = {
  'blok m': 'Jakarta',
  'pik': 'Jakarta',
  'kelapa gading': 'Jakarta',
  'grand indonesia': 'Jakarta',
  'sudirman': 'Jakarta',
  'thamrin': 'Jakarta',
  'kemang': 'Jakarta',
  'senayan': 'Jakarta',
  'menteng': 'Jakarta',
  'bsd': 'Tangerang',
  'alam sutera': 'Tangerang',
  'gading serpong': 'Tangerang',
  'summarecon bekasi': 'Bekasi',
  'harapan indah': 'Bekasi',
  'yasmin': 'Bogor',
  'sentul': 'Bogor',
  'puncak': 'Bogor',
  'cisarua': 'Bogor',
  'lembang': 'Bandung',
  'dago': 'Bandung',
  'braga': 'Bandung',
  'cihampelas': 'Bandung',
  'pasteur': 'Bandung',
  'buah batu': 'Bandung',
  'malioboro': 'Yogyakarta',
  'prawirotaman': 'Yogyakarta',
  'kuta': 'Bali',
  'seminyak': 'Bali',
  'ubud': 'Bali',
  'canggu': 'Bali',
  'nusa dua': 'Bali',
  'tunjungan': 'Surabaya',
  'pakuwon': 'Surabaya'
};

const SHORT_CITY = {
  jkt: 'Jakarta',
  bdg: 'Bandung',
  bgr: 'Bogor',
  bks: 'Bekasi',
  tng: 'Tangerang',
  dpk: 'Depok',
  sby: 'Surabaya',
  mlg: 'Malang',
  smg: 'Semarang',
  jogja: 'Yogyakarta',
  jgj: 'Yogyakarta'
};

const CITY_LIST = [
  'jakarta',
  'bandung',
  'bogor',
  'depok',
  'tangerang',
  'bekasi',
  'surabaya',
  'yogyakarta',
  'semarang',
  'medan',
  'makassar',
  'bali',
  'denpasar',
  'lombok',
  'malang',
  'solo',
  'palembang',
  'pekanbaru',
  'batam',
  'balikpapan',
  'manado',
  'cianjur',
  'sukabumi',
  'cirebon',
  'tasikmalaya',
  'garut',
  'purwokerto',
  'magelang',
  'samarinda',
  'pontianak',
  'banjarmasin',
  'mataram'
];

const CATEGORY_KEYWORDS = {
  makanan: [
    'makan',
    'makanan',
    'kuliner',
    'resto',
    'restoran',
    'food',
    'sushi',
    'ramen',
    'udon',
    'bakso',
    'soto',
    'nasi',
    'ayam',
    'seafood',
    'steak',
    'pizza',
    'burger',
    'batagor',
    'siomay',
    'mie',
    'mi',
    'bakmi',
    'gudeg',
    'rendang',
    'dimsum',
    'hotpot',
    'bbq',
    'grill',
    'all you can eat',
    'ayce',
    'warung',
    'kedai',
    'gyukaku',
    'yakiniku',
    'omakase',
    'pecel',
    'lele',
    'padang',
    'warteg',
    'shabu',
    'sukiyaki'
  ],
  cafe: [
    'cafe',
    'kafe',
    'coffee',
    'kopi',
    'ngopi',
    'nongkrong',
    'coffeeshop',
    'kedai kopi',
    'roastery',
    'tea',
    'teh',
    'dessert',
    'kue'
  ],
  wisata: [
    'wisata',
    'liburan',
    'jalan',
    'jalan-jalan',
    'piknik',
    'kebun',
    'taman',
    'museum',
    'pantai',
    'gunung',
    'zoo',
    'kebun binatang',
    'waterboom',
    'theme park',
    'air terjun',
    'curug',
    'danau',
    'waduk',
    'bukit',
    'hutan'
  ],
  hotel: [
    'hotel',
    'resort',
    'villa',
    'penginapan',
    'menginap',
    'staycation',
    'homestay',
    'guest house',
    'airbnb'
  ],
  belanja: [
    'mall',
    'belanja',
    'shopping',
    'pasar',
    'market',
    'thrift',
    'oleh-oleh',
    'souvenir',
    'distro',
    'butik'
  ],
  hiburan: [
    'bioskop',
    'karaoke',
    'bowling',
    'escape room',
    'arcade',
    'game center',
    'spa',
    'salon',
    'fitness',
    'gym'
  ]
};

const BRAND_WORDS = {
  ayce: 'AYCE',
  bbq: 'BBQ',
  pik: 'PIK',
  bsd: 'BSD',
  gi: 'GI',
  hachigrill: 'HachiGrill',
  'hachi grill': 'Hachi Grill',
  gyukaku: 'Gyukaku'
};

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function titleCase(text) {
  const cleaned = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  if (!cleaned) return '';

  let result = cleaned
    .split(' ')
    .map((word) => BRAND_WORDS[word] || word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  for (const [key, value] of Object.entries(BRAND_WORDS)) {
    const regex = new RegExp(`\\b${escapeRegExp(key)}\\b`, 'gi');
    result = result.replace(regex, value);
  }

  result = result
    .replace(/\bAll You Can Eat\b/gi, 'All You Can Eat')
    .replace(/\bDi\b/g, 'di')
    .replace(/\bKe\b/g, 'ke')
    .replace(/\bDan\b/g, 'dan')
    .replace(/\bYang\b/g, 'yang');

  return result.charAt(0).toUpperCase() + result.slice(1);
}

function detectCity(text) {
  const lower = String(text || '').toLowerCase();

  for (const [area, city] of Object.entries(AREA_TO_CITY)) {
    if (lower.includes(area)) return city;
  }

  for (const [shortName, city] of Object.entries(SHORT_CITY)) {
    const regex = new RegExp(`\\b${escapeRegExp(shortName)}\\b`, 'i');
    if (regex.test(lower)) return city;
  }

  for (const city of CITY_LIST) {
    const regex = new RegExp(`\\b${escapeRegExp(city)}\\b`, 'i');
    if (regex.test(lower)) return titleCase(city);
  }

  return null;
}

function detectCategory(text) {
  const lower = String(text || '').toLowerCase();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) return category;
    }
  }

  return 'lainnya';
}

function extractName(text, city) {
  let name = String(text || '').toLowerCase();

  if (city) {
    const cityPattern = escapeRegExp(city.toLowerCase());
    name = name.replace(new RegExp(`\\s+(di|ke)\\s+${cityPattern}\\b`, 'gi'), ' ');
    name = name.replace(new RegExp(`\\b${cityPattern}\\b`, 'gi'), ' ');
  }

  const actionWords = [
    'pengen banget makan di',
    'pengen banget ke',
    'pengen banget',
    'pengen makan di',
    'pengen makan',
    'pengen ke',
    'pengen',
    'mau banget makan di',
    'mau banget ke',
    'mau banget',
    'mau makan di',
    'mau makan',
    'mau wisata',
    'mau belanja',
    'mau nginep',
    'mau ke',
    'mau',
    'ingin makan di',
    'ingin makan',
    'ingin wisata',
    'ingin ke',
    'ingin',
    'pergi ke',
    'jalan ke',
    'visit ke',
    'visit',
    'save wishlist',
    'simpan wishlist',
    'tambah wishlist',
    'catat wishlist',
    'note wishlist',
    'wishlist',
    'save',
    'simpan',
    'tambahin',
    'tambah',
    'catat',
    'note',
    'cobain',
    'coba',
    'add',
    'makanan',
    'makan di',
    'makan'
  ];

  for (const word of actionWords) {
    name = name.replace(new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi'), ' ');
  }

  name = name.replace(/^\s*(di|ke)\s+/gi, '');
  name = name.replace(/\s+(di|ke)\s*$/gi, '');
  name = name.replace(/\s+/g, ' ').trim();

  return titleCase(name);
}

module.exports = {
  detectCity,
  detectCategory,
  extractName,
  titleCase
};
