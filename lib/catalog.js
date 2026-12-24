/**
 * Katalog barang Warung Madura, tier gift TikTok, dan level upgrade warung.
 */

const MENU_ITEMS = [
  {
    id: 'mie',
    name: 'Mie Instan',
    emoji: '🍜',
    price: 4000,
    color: '#e53935',
    keywords: ['mie', 'indomie', 'sarimi', 'supermi', 'sedap', 'popmie', 'noodle', 'goreng', 'kuah']
  },
  {
    id: 'kopi',
    name: 'Kopi Sachet',
    emoji: '☕',
    price: 3500,
    color: '#6d4c41',
    keywords: ['kopi', 'coffee', 'kapal', 'goodday', 'abc', 'tubruk', 'susu', 'matcha', 'milo']
  },
  {
    id: 'es',
    name: 'Es Teh / Minuman',
    emoji: '🧋',
    price: 5000,
    color: '#00acc1',
    keywords: ['es', 'teh', 'aqua', 'air', 'minum', 'fanta', 'sprite', 'coca', 'dingin', 'pocari', 'marimas', 'nutrisari']
  },
  {
    id: 'bensin',
    name: 'Bensin Eceran',
    emoji: '⛽',
    price: 12000,
    color: '#43a047',
    vehicle: true,
    keywords: ['bensin', 'pertalite', 'pertamax', 'solar', 'bbm', 'isi', 'motor', 'pertamini', 'liter']
  },
  {
    id: 'gas',
    name: 'Gas LPG 3kg',
    emoji: '🟢',
    price: 22000,
    color: '#2e7d32',
    keywords: ['gas', 'lpg', 'melon', 'tabung', 'elpiji']
  },
  {
    id: 'galon',
    name: 'Air Galon',
    emoji: '💧',
    price: 20000,
    color: '#1e88e5',
    keywords: ['galon', 'isiulang', 'leminerale', 'mineral']
  },
  {
    id: 'krupuk',
    name: 'Kerupuk Kaleng',
    emoji: '🍘',
    price: 2000,
    color: '#fbc02d',
    keywords: ['krupuk', 'kerupuk', 'snack', 'chiki', 'jajan', 'biscuit', 'biskuit', 'roti', 'wafer', 'permen']
  },
  {
    id: 'rokok',
    name: 'Rokok Ketengan',
    emoji: '🚬',
    price: 2500,
    color: '#546e7a',
    keywords: ['rokok', 'sebat', 'korek', 'surya', 'sampoerna', 'djarum', 'marlboro', 'filter']
  },
  {
    id: 'telur',
    name: 'Telur & Sembako',
    emoji: '🥚',
    price: 18000,
    color: '#ff9800',
    keywords: ['telur', 'telor', 'beras', 'gula', 'minyak', 'garam', 'kecap', 'sembako', 'tepung', 'bawang']
  },
  {
    id: 'pulsa',
    name: 'Pulsa & Token PLN',
    emoji: '⚡',
    price: 25000,
    color: '#fdd835',
    keywords: ['pulsa', 'token', 'listrik', 'pln', 'kuota', 'data', 'dana', 'ovo', 'gopay', 'topup']
  },
  {
    id: 'gorengan',
    name: 'Gorengan Hangat',
    emoji: '🥟',
    price: 3000,
    color: '#f57c00',
    keywords: ['gorengan', 'bakwan', 'tempe', 'tahu', 'pisang', 'mendoan', 'risol', 'lumpia']
  }
];

const GIFT_TIERS = [
  {
    tier: 'mega',
    minCoins: 500,
    label: 'PESTA SULTAN 24 JAM',
    rewardRp: 1000000,
    qty: 20,
    color: '#ff4081',
    banner: 'Sultan borong seisi warung!'
  },
  {
    tier: 'large',
    minCoins: 100,
    label: 'BORONG ETALASE',
    rewardRp: 300000,
    qty: 10,
    color: '#ffd600',
    banner: 'Borong satu etalase!'
  },
  {
    tier: 'medium',
    minCoins: 10,
    label: 'ISI PERTAMINI & GAS',
    rewardRp: 75000,
    qty: 4,
    color: '#00e676',
    banner: 'Full tank bensin & borong gas!'
  },
  {
    tier: 'small',
    minCoins: 1,
    label: 'TRAKTIR KOPI',
    rewardRp: 15000,
    qty: 1,
    color: '#40c4ff',
    banner: 'Traktir kopi & jajan!'
  }
];

const WARUNG_LEVELS = [
  { level: 1, name: 'Warung Tenda Sederhana', minOmzet: 0 },
  { level: 2, name: 'Warung Madura 24 Jam', minOmzet: 100000 },
  { level: 3, name: 'Warung + Pertamini', minOmzet: 500000 },
  { level: 4, name: 'Warung Modern Neon', minOmzet: 1500000 },
  { level: 5, name: 'Warung Sultan 24 Jam', minOmzet: 5000000 }
];

const RANDOM_LINES = {
  buka: 'Warung Madura buka terus 24 jam, tutup cuma pas kiamat!',
  tanya: [
    'Ada dong! Komplit dari jarum sampai token listrik!',
    'Siap bos, langsung ambil sendiri atau abang ambilin?',
    'Tenang, harga bersahabat, senyum gratis!',
    'Warung Madura nggak pernah libur, monggo mampir!',
    'Bensin eceran full tank, gas melon ready!'
  ]
};

function findMenuItemByComment(comment = '') {
  const lower = String(comment || '').toLowerCase();
  if (!lower.trim()) {
    return pickRandomMenuItem();
  }
  const tokens = lower.split(/[^a-z0-9]+/).filter(Boolean);
  for (const item of MENU_ITEMS) {
    for (const kw of item.keywords) {
      if (tokens.includes(kw) || (kw.length >= 4 && lower.includes(kw))) {
        return item;
      }
    }
  }
  return pickRandomMenuItem();
}

function pickRandomMenuItem() {
  return MENU_ITEMS[Math.floor(Math.random() * MENU_ITEMS.length)];
}

function getGiftTier(totalCoins) {
  const coins = Math.max(1, Number(totalCoins) || 1);
  for (const t of GIFT_TIERS) {
    if (coins >= t.minCoins) return t;
  }
  return GIFT_TIERS[GIFT_TIERS.length - 1];
}

function getLevelInfo(omzet) {
  const val = Math.max(0, Number(omzet) || 0);
  let current = WARUNG_LEVELS[0];
  let next = null;
  for (let i = 0; i < WARUNG_LEVELS.length; i++) {
    if (val >= WARUNG_LEVELS[i].minOmzet) {
      current = WARUNG_LEVELS[i];
      next = WARUNG_LEVELS[i + 1] || null;
    }
  }
  const progress = next
    ? Math.min(1, Math.max(0, (val - current.minOmzet) / (next.minOmzet - current.minOmzet)))
    : 1;
  return { ...current, next, progress };
}

function formatRupiah(num) {
  return 'Rp ' + Math.round(Number(num) || 0).toLocaleString('id-ID');
}

module.exports = {
  MENU_ITEMS,
  GIFT_TIERS,
  WARUNG_LEVELS,
  RANDOM_LINES,
  findMenuItemByComment,
  pickRandomMenuItem,
  getGiftTier,
  getLevelInfo,
  formatRupiah
};
