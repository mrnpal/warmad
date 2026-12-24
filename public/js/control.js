const origin = window.location.origin;
document.getElementById('webhook-url').textContent = `${origin}/api/tikfinity`;
document.getElementById('obs-url').textContent = `${origin}/?obs=1`;

const toastEl = document.getElementById('toast');
function toast(msg) {
  toastEl.textContent = msg;
  setTimeout(() => {
    if (toastEl.textContent === msg) toastEl.textContent = '';
  }, 2800);
}

function fmtRp(n) {
  return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}

async function postJson(url, body = {}) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

async function refreshStatus() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    const tf = data.tikfinity;
    const st = data.state;

    const statusMap = {
      connected: '🟢 Terhubung ke TikFinity',
      connecting: '🟡 Sedang menghubungkan...',
      error: `🔴 Error: ${tf.lastError || 'Gagal terhubung'}`,
      disconnected: '⚪ Terputus (Mode Simulasi/Webhook aktif)'
    };
    document.getElementById('tf-status-text').textContent =
      `Status: ${statusMap[tf.status] || tf.status} • Event masuk: ${tf.eventCount}`;

    const urlInput = document.getElementById('tf-url');
    if (document.activeElement !== urlInput) {
      urlInput.value = tf.url;
    }

    document.getElementById('stats-summary').innerHTML = `
      <div>💰 Omzet: <b>${fmtRp(st.omzet)}</b></div>
      <div>🏪 Level: <b>Lv ${st.level.level} — ${st.level.name}</b></div>
      <div>🛒 Total Terjual: <b>${st.totalSales}</b> item</div>
      <div>❤️ Likes: <b>${st.totalLikes}</b> | ⭐ Follow: <b>${st.totalFollows}</b> | 🎁 Gift: <b>${st.totalGifts}</b></div>
      <div>🖥️ Layar game aktif: <b>${data.clients}</b> tab</div>
    `;
  } catch (err) {
    console.error(err);
  }
}

refreshStatus();
setInterval(refreshStatus, 2500);

document.getElementById('btn-save-tf').addEventListener('click', async () => {
  const url = document.getElementById('tf-url').value.trim();
  const data = await postJson('/api/tikfinity/config', { url, autoConnect: true });
  toast(data.ok ? 'URL TikFinity disimpan & mulai menghubungkan!' : `Gagal: ${data.error}`);
  refreshStatus();
});

document.getElementById('btn-disconnect-tf').addEventListener('click', async () => {
  const url = document.getElementById('tf-url').value.trim();
  const data = await postJson('/api/tikfinity/config', { url, autoConnect: false });
  toast(data.ok ? 'Koneksi otomatis TikFinity dimatikan.' : `Gagal: ${data.error}`);
  refreshStatus();
});

function getSimName() {
  return document.getElementById('sim-name').value.trim() || undefined;
}

document.getElementById('sim-chat').addEventListener('click', async () => {
  await postJson('/api/simulate', {
    kind: 'chat',
    nickname: getSimName(),
    comment: document.getElementById('sim-comment').value
  });
  toast('Event chat dikirim!');
});

document.getElementById('sim-bensin').addEventListener('click', async () => {
  await postJson('/api/simulate', {
    kind: 'chat',
    nickname: getSimName(),
    comment: 'Bang isi bensin pertalite 1 liter!'
  });
  toast('Motor meluncur ke Pertamini!');
});

document.getElementById('sim-gas').addEventListener('click', async () => {
  await postJson('/api/simulate', {
    kind: 'chat',
    nickname: getSimName(),
    comment: 'Beli gas melon lpg 3kg dong!'
  });
  toast('Event beli gas melon dikirim!');
});

document.getElementById('sim-like').addEventListener('click', async () => {
  await postJson('/api/simulate', { kind: 'like', nickname: getSimName(), likeCount: 40 });
  toast('+40 Likes dikirim!');
});

document.getElementById('sim-follow').addEventListener('click', async () => {
  await postJson('/api/simulate', { kind: 'follow', nickname: getSimName() });
  toast('Event langganan baru dikirim!');
});

document.getElementById('sim-share').addEventListener('click', async () => {
  await postJson('/api/simulate', { kind: 'share', nickname: getSimName() });
  toast('Event share dikirim!');
});

document.getElementById('sim-rush').addEventListener('click', async () => {
  await postJson('/api/simulate', { kind: 'rush', count: 5 });
  toast('Rombongan 5 pembeli datang!');
});

document.querySelectorAll('[data-gift]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const coins = Number(btn.getAttribute('data-gift'));
    const giftName = btn.getAttribute('data-name');
    await postJson('/api/simulate', {
      kind: 'gift',
      nickname: getSimName(),
      diamondCount: coins,
      giftName,
      repeatCount: 1
    });
    toast(`Gift ${giftName} (${coins} koin) dikirim!`);
  });
});

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const val = btn.getAttribute('data-time');
    await postJson('/api/scene/command', { command: 'time', value: val });
    toast(`Suasana diganti ke ${val}`);
  });
});

document.getElementById('btn-fireworks').addEventListener('click', async () => {
  await postJson('/api/scene/command', { command: 'fireworks' });
  toast('Kembang api dinyalakan!');
});

document.getElementById('btn-reset').addEventListener('click', async () => {
  if (!confirm('Yakin mau reset semua omzet dan leaderboard warung?')) return;
  await postJson('/api/state/reset');
  toast('Data warung berhasil direset!');
  refreshStatus();
});
