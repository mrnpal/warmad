# 🏪 Warung Madura 3D (TikFinity + Node.js)

Game interaktif **Warung Madura 3D** untuk **TikTok Live** yang menampilkan suasana kios khas Indonesia lengkap dengan:
- Spanduk ikonik **"WARUNG MADURA 24 JAM — BUKA TERUS KECUALI KIAMAT"**
- **Etalase kaca** + **Toples kerupuk** + **Kulkas minuman** + **Rentengan kopi/sachet**
- **Rak bensin eceran** & mesin **Pertamini** (pembeli bensin datang naik motor matic!)
- **Tabung gas LPG 3kg (Gas Melon)**, **galon air**, & **kursi plastik**
- **Abang Madura** berpeci yang melayani pembeli, menyapa, melompat saat dapat gift
- **5 Level Upgrade Warung** otomatis mengikuti total omzet (menambah lampu hias, neon, rak gas, hingga papan **WARUNG SULTAN 24 JAM** & spotlight!)
- Server **Node.js + Express + WebSocket (`ws`)** yang terhubung langsung ke **TikFinity**

---

## 🚀 Cara Menjalankan

```bash
cd /Users/mrnpal/.gemini/antigravity/scratch/warung-madura-3d
npm install
npm start
```

Buka di browser:
- **Game 3D + Simulator Cepat**: http://localhost:3000/
- **Mode Bersih OBS / TikTok Live Studio**: http://localhost:3000/?obs=1
- **Panel Kontrol Streamer**: http://localhost:3000/control

---

## 🔌 Integrasi TikFinity

### Metode 1: TikFinity Desktop WebSocket (Direkomendasikan)
1. Buka aplikasi **TikFinity Desktop** dan hubungkan ke live TikTok kamu.
2. TikFinity otomatis membuka WebSocket lokal di `ws://127.0.0.1:21213/`.
3. Server Node.js ini otomatis terhubung dan melakukan reconnect jika sempat terputus.
4. Kamu juga bisa mengubah URL WebSocket kapan saja lewat halaman `/control` atau file `.env`.

### Metode 2: TikFinity Webhook (Actions & Events)
Jika ingin pakai **Webhook**, arahkan action TikFinity (POST JSON) ke:
- `http://localhost:3000/api/tikfinity`
- Atau spesifik per event: `/api/webhook/chat`, `/api/webhook/gift`, `/api/webhook/like`, `/api/webhook/follow`, `/api/webhook/share`

---

## 🎮 Interaksi Penonton TikTok

| Event TikTok | Aksi di Game 3D |
|---|---|
| **Chat / Komentar** | Penonton berjalan ke warung membawa balon chat! Keyword otomatis: `mie`, `kopi`, `es`, `bensin` (datang naik motor ke Pertamini!), `gas`, `galon`, `krupuk`, `rokok`, `telur`, `pulsa`, `gorengan`, atau `!tanya` |
| **Like (Tap-tap)** | Muncul partikel hati & mengisi **Meteran Ramai**. Saat penuh memicu **🔥 JAM RAMAI 2x OMZET** selama 18 detik! |
| **Follow** | Pembeli **VIP ⭐ Langganan Baru** dengan cincin emas + bonus tip Rp 10.000 |
| **Share** | Pengendara motor ojek melintas promosiin warung + bonus 2x omzet 10 detik |
| **Gift 1–9 koin** | Traktir Kopi / Jajan (+Rp 15.000+) |
| **Gift 10–99 koin** | Motor matic isi Pertamini & borong gas (+Rp 75.000+) |
| **Gift 100–499 koin** | Borong satu etalase + kembang api (+Rp 300.000+) |
| **Gift 500+ koin** | Pesta Sultan 24 Jam + kembang api + spotlight (+Rp 1.000.000+) |

Data omzet, level, dan leaderboard **tersimpan otomatis** di `data/warung-state.json`.
# warmad
