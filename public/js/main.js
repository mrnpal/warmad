/**
 * Main Controller Warung Madura 3D:
 * renderer Three.js, OrbitControls, WebSocket client ke Node.js server,
 * antrean aktor 3D, perayaan gift/level-up, & update HUD realtime.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { WarungScene } from './warungScene.js';
import { KeeperActor, CustomerActor, ScooterActor, EffectsManager } from './actors.js';

const params = new URLSearchParams(window.location.search);
if (params.get('obs') === '1') {
  document.body.classList.add('obs-mode');
}

const audio = new window.WarungAudio();
const container = document.getElementById('scene-container');

// Three.js Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
const defaultCamPos = new THREE.Vector3(2.8, 4.9, 13.4);
const defaultTarget = new THREE.Vector3(-0.35, 1.9, 0.2);
camera.position.copy(defaultCamPos);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.copy(defaultTarget);
controls.minDistance = 6;
controls.maxDistance = 24;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minPolarAngle = 0.2;

// Build Warung 3D world & actors
const warung = new WarungScene(scene);
const keeper = new KeeperActor(scene);
const effects = new EffectsManager(scene);

const activeActors = [];
const MAX_ACTORS = 14;
const slotPool = [-2.2, -1.2, -0.2, 0.85, 1.85, 2.75, -3.1];
let nextSlotIdx = 0;

let latestState = null;
let alertTimer = null;
let camShake = 0;
let camZoomTimer = 0;

// UI refs
const elOmzet = document.getElementById('omzet-value');
const elLevelName = document.getElementById('level-name');
const elLevelPct = document.getElementById('level-pct');
const elLevelFill = document.getElementById('level-fill');
const elLikeText = document.getElementById('like-meter-text');
const elLikeFill = document.getElementById('like-fill');
const elSales = document.getElementById('stat-sales');
const elLikes = document.getElementById('stat-likes');
const elFollows = document.getElementById('stat-follows');
const elGifts = document.getElementById('stat-gifts');
const elLeaderboard = document.getElementById('leaderboard-list');
const elFeed = document.getElementById('feed-list');
const elTikPill = document.getElementById('tikfinity-pill');
const elTikLabel = document.getElementById('tikfinity-label');
const elRushBadge = document.getElementById('rush-badge');
const elRushTimer = document.getElementById('rush-timer');
const elAlertBanner = document.getElementById('alert-banner');
const elAlertTag = document.getElementById('alert-tag');
const elAlertTitle = document.getElementById('alert-title');
const elAlertSub = document.getElementById('alert-sub');

function fmtRp(n) {
  return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}

function showAlert(tag, title, sub, duration = 3600) {
  elAlertTag.textContent = tag;
  elAlertTitle.textContent = title;
  elAlertSub.textContent = sub;
  elAlertBanner.classList.add('show');
  clearTimeout(alertTimer);
  alertTimer = setTimeout(() => {
    elAlertBanner.classList.remove('show');
  }, duration);
}

function updateTikFinityStatus(status) {
  if (!status) return;
  elTikPill.classList.remove('connected', 'connecting');
  if (status.status === 'connected') {
    elTikPill.classList.add('connected');
    elTikLabel.textContent = 'TikFinity Live';
  } else if (status.status === 'connecting') {
    elTikPill.classList.add('connecting');
    elTikLabel.textContent = 'Menghubungkan...';
  } else {
    elTikLabel.textContent = 'Simulasi / Offline';
  }
}

function renderState(state) {
  if (!state) return;
  latestState = state;
  elOmzet.textContent = fmtRp(state.omzet);

  if (state.level) {
    elLevelName.textContent = `Lv ${state.level.level} • ${state.level.name}`;
    const pct = Math.round((state.level.progress || 0) * 100);
    elLevelPct.textContent = state.level.next ? `${pct}%` : 'MAX';
    elLevelFill.style.width = `${pct}%`;
    warung.setLevel(state.level.level);
  }

  const meter = state.likeMeter || 0;
  const meterMax = state.likeMeterMax || 100;
  elLikeText.textContent = `${meter} / ${meterMax}`;
  elLikeFill.style.width = `${Math.min(100, (meter / meterMax) * 100)}%`;

  elSales.textContent = state.totalSales || 0;
  elLikes.textContent = state.totalLikes || 0;
  elFollows.textContent = state.totalFollows || 0;
  elGifts.textContent = state.totalGifts || 0;

  warung.setRushActive(Boolean(state.rushActive));

  // Top buyers
  elLeaderboard.innerHTML = '';
  const buyers = state.topBuyers || [];
  if (!buyers.length) {
    const li = document.createElement('li');
    li.className = 'leaderboard-item';
    li.innerHTML = '<span class="lb-name">Belum ada pembeli</span>';
    elLeaderboard.appendChild(li);
  } else {
    const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
    buyers.slice(0, 5).forEach((b, i) => {
      const li = document.createElement('li');
      li.className = 'leaderboard-item';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'lb-name';
      nameSpan.textContent = `${medals[i] || i + 1 + '.'} ${b.nickname}`;
      const spentSpan = document.createElement('span');
      spentSpan.className = 'lb-spent';
      spentSpan.textContent = fmtRp(b.spent);
      li.appendChild(nameSpan);
      li.appendChild(spentSpan);
      elLeaderboard.appendChild(li);
    });
  }

  // Recent events feed
  elFeed.innerHTML = '';
  const events = state.recentEvents || [];
  if (!events.length) {
    const li = document.createElement('li');
    li.className = 'feed-item';
    li.innerHTML = '<span class="feed-left">Menunggu event TikFinity...</span>';
    elFeed.appendChild(li);
  } else {
    events.slice(0, 6).forEach((ev) => {
      const li = document.createElement('li');
      li.className = `feed-item ${ev.kind || ''}`;
      const left = document.createElement('span');
      left.className = 'feed-left';
      left.textContent = `${ev.nickname}: ${ev.text}`;
      const right = document.createElement('span');
      right.className = 'feed-rp';
      right.textContent = ev.detail || '';
      li.appendChild(left);
      li.appendChild(right);
      elFeed.appendChild(li);
    });
  }
}

function nextSlotX() {
  const x = slotPool[nextSlotIdx % slotPool.length] + (Math.random() - 0.5) * 0.25;
  nextSlotIdx += 1;
  return x;
}

function pushActor(actor) {
  activeActors.push(actor);
  while (activeActors.length > MAX_ACTORS) {
    const old = activeActors.shift();
    if (!old.done) {
      old.dispose();
      old.done = true;
    }
  }
}

function triggerFireworksBurst(count = 4) {
  const colors = [0xffd600, 0xff4081, 0x00e676, 0x40c4ff, 0xff6e40];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const fx = (Math.random() - 0.5) * 9;
      const fy = 5.4 + Math.random() * 2.8;
      const fz = -1.5 + (Math.random() - 0.5) * 2.5;
      effects.spawnFirework(fx, fy, fz, colors[i % colors.length]);
    }, i * 280);
  }
}

function handleAction(action) {
  if (!action) return;

  if (action.kind === 'order') {
    const { user, item, qty, earned, vehicle } = action;
    audio.playOrderPop();
    const label = `${item.emoji} ${qty > 1 ? qty + 'x ' : ''}${item.name}`;

    if (vehicle) {
      const scooter = new ScooterActor(scene, {
        nickname: user.nickname,
        bubbleText: label,
        badge: 'PERTAMINI',
        onArrive: () => {
          audio.playHorn();
          keeper.serve(-2.2);
          keeper.say(`Siap ${user.nickname}! Full tank!`);
          effects.spawnCoins(-4.8, 1.9, 2.2, 8);
          effects.spawnPopup(`+${fmtRp(earned)}`, -4.8, 2.8, 2.4, '#69f0ae');
          audio.playCashRegister();
        }
      });
      pushActor(scooter);
    } else {
      const slotX = nextSlotX();
      const customer = new CustomerActor(scene, {
        nickname: user.nickname,
        bubbleText: label,
        slotX,
        onArrive: () => {
          keeper.serve(slotX);
          keeper.say(`Makasih ${user.nickname.slice(0, 12)}!`, 2.2);
          effects.spawnCoins(slotX, 1.6, 1.2, 6);
          effects.spawnPopup(`+${fmtRp(earned)}`, slotX, 2.5, 1.4, '#ffd600');
          audio.playCashRegister();
        }
      });
      pushActor(customer);
    }
  } else if (action.kind === 'reply') {
    keeper.say(action.reply, 3.8);
    audio.playOrderPop();
  } else if (action.kind === 'shop_status') {
    keeper.say(action.reply, 3.8);
    keeper.celebrate(1.2);
  } else if (action.kind === 'like') {
    audio.playLike();
    effects.spawnHearts(0, 2.4, 1.8, Math.min(12, Math.max(4, Math.ceil(action.likeCount / 4))));
    if (action.rushTriggered) {
      audio.playRush();
      keeper.celebrate(3.0);
      keeper.say('RAMAI POL!! 2x OMZET!!', 4.0);
      effects.spawnConfetti(0, 3.8, 1.5, 36);
      showAlert('🔥 METERAN LIKE PENUH', 'JAM RAMAI 2x OMZET!', 'Aktif selama 18 detik!', 3800);
    }
  } else if (action.kind === 'follow') {
    audio.playFollow();
    keeper.celebrate(2.0);
    keeper.say(`Selamat datang langganan ${action.user.nickname}!`, 3.5);
    const vip = new CustomerActor(scene, {
      nickname: action.user.nickname,
      bubbleText: '⭐ Langganan Baru!',
      isVip: true,
      badge: 'FOLLOW',
      slotX: 0,
      waitDuration: 4.0,
      onArrive: () => {
        effects.spawnCoins(0, 1.8, 1.2, 12);
        effects.spawnPopup(`+${fmtRp(action.earned)}`, 0, 2.8, 1.4, '#ffd600');
      }
    });
    pushActor(vip);
    showAlert('⭐ LANGGANAN BARU', action.user.nickname, `Bonus Tip +${fmtRp(action.earned)}`, 3200);
  } else if (action.kind === 'share') {
    audio.playHorn();
    keeper.say(`Makasih udah share ${action.user.nickname}!`, 3.2);
    const ojol = new ScooterActor(scene, {
      nickname: action.user.nickname,
      bubbleText: '🛵 Promosiin Warung!',
      badge: 'SHARE',
      color: 0x00c853,
      stopX: -1.8,
      onArrive: () => {
        effects.spawnCoins(-1.8, 1.8, 4.0, 10);
        effects.spawnPopup(`+${fmtRp(action.earned)}`, -1.8, 2.9, 4.0, '#69f0ae');
      }
    });
    pushActor(ojol);
    showAlert('🛵 PROMOSI WARUNG', `${action.user.nickname} Share Live!`, 'Bonus 2x Omzet +10 detik!', 3200);
  } else if (action.kind === 'gift') {
    const { user, giftName, repeatCount, tier, tierLabel, earned } = action;
    audio.playGift(tier);
    keeper.celebrate(tier === 'mega' ? 5.0 : tier === 'large' ? 3.5 : 2.2);
    keeper.say(`MAJUUU ${user.nickname.slice(0, 12)}!!`, 4.0);

    if (tier === 'medium' || tier === 'mega') {
      const motor = new ScooterActor(scene, {
        nickname: user.nickname,
        bubbleText: `🎁 ${giftName} x${repeatCount}`,
        badge: tier === 'mega' ? 'SULTAN' : 'GIFT',
        isVip: true,
        color: tier === 'mega' ? 0xff4081 : 0xffd600,
        stopX: tier === 'mega' ? -0.5 : -4.4,
        waitDuration: 4.8,
        onArrive: () => {
          effects.spawnConfetti(0, 3.6, 1.8, tier === 'mega' ? 75 : 35);
          effects.spawnCoins(0, 2.2, 1.8, 20);
          effects.spawnPopup(`+${fmtRp(earned)}`, 0, 3.4, 2.0, '#ffeb3b');
        }
      });
      pushActor(motor);
    } else {
      const vip = new CustomerActor(scene, {
        nickname: user.nickname,
        bubbleText: `🎁 ${giftName} x${repeatCount}`,
        isVip: true,
        badge: tier === 'large' ? 'BORONG' : 'GIFT',
        slotX: 0.1,
        waitDuration: 4.5,
        onArrive: () => {
          effects.spawnConfetti(0, 3.0, 1.5, tier === 'large' ? 48 : 20);
          effects.spawnCoins(0, 1.9, 1.3, 14);
          effects.spawnPopup(`+${fmtRp(earned)}`, 0, 3.0, 1.5, '#ffeb3b');
        }
      });
      pushActor(vip);
    }

    if (tier === 'large' || tier === 'mega') {
      triggerFireworksBurst(tier === 'mega' ? 7 : 4);
      camShake = tier === 'mega' ? 0.25 : 0.12;
      camZoomTimer = tier === 'mega' ? 3.2 : 1.8;
    }
    showAlert(
      `🎁 ${tierLabel}`,
      `${user.nickname} kirim ${giftName} x${repeatCount}`,
      `Omzet Warung +${fmtRp(earned)}`,
      tier === 'mega' ? 5200 : 3800
    );
  } else if (action.kind === 'join') {
    // Occasional passerby greeting
    if (activeActors.length < 6) {
      pushActor(
        new CustomerActor(scene, {
          nickname: action.user.nickname,
          bubbleText: 'Mampir dulu~',
          slotX: nextSlotX(),
          waitDuration: 2.0
        })
      );
    }
  }

  if (action.leveledUp) {
    audio.playLevelUp();
    triggerFireworksBurst(6);
    effects.spawnConfetti(0, 4.5, 1.0, 60);
    keeper.celebrate(4.2);
    showAlert(
      '🎊 NAIK LEVEL WARUNG!',
      `WARUNG LEVEL ${action.newLevel}`,
      'Tampilan warung makin mewah!',
      5000
    );
  }
}

// WebSocket Connection to Node.js Server
let socket = null;
function connectWS() {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  socket = new WebSocket(`${proto}//${window.location.host}/ws`);

  socket.addEventListener('open', () => {
    // Keepalive
  });

  socket.addEventListener('message', (event) => {
    let msg;
    try {
      msg = JSON.parse(event.data);
    } catch {
      return;
    }

    if (msg.type === 'init') {
      renderState(msg.state);
      updateTikFinityStatus(msg.tikfinity);
    } else if (msg.type === 'tikfinity_status') {
      updateTikFinityStatus(msg.status);
    } else if (msg.type === 'tick') {
      renderState(msg.state);
      (msg.actions || []).forEach(handleAction);
    } else if (msg.type === 'state_reset') {
      renderState(msg.state);
      keeper.say('Omzet direset! Gas jualan lagi!', 3.0);
    } else if (msg.type === 'scene_command') {
      if (msg.command === 'time') {
        setTimeMode(msg.value);
      } else if (msg.command === 'fireworks') {
        triggerFireworksBurst(6);
        audio.playLevelUp();
      }
    }
  });

  socket.addEventListener('close', () => {
    setTimeout(connectWS, 2000);
  });
}
connectWS();

// Quick simulator buttons
async function simulate(body) {
  audio.ensureContext();
  try {
    await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  } catch (err) {
    console.error('Simulate error:', err);
  }
}

document.getElementById('btn-sim-chat')?.addEventListener('click', () => simulate({ kind: 'chat' }));
document.getElementById('btn-sim-bensin')?.addEventListener('click', () =>
  simulate({ kind: 'chat', comment: 'Bang isi bensin pertalite full tank!' })
);
document.getElementById('btn-sim-like')?.addEventListener('click', () =>
  simulate({ kind: 'like', likeCount: 30 })
);
document.getElementById('btn-sim-follow')?.addEventListener('click', () => simulate({ kind: 'follow' }));
document.getElementById('btn-sim-gift')?.addEventListener('click', () =>
  simulate({ kind: 'gift', diamondCount: 30, giftName: 'Doughnut', repeatCount: 1 })
);
document.getElementById('btn-sim-mega')?.addEventListener('click', () =>
  simulate({ kind: 'gift', diamondCount: 600, giftName: 'Galaxy Sultan', repeatCount: 1 })
);

const timeModes = [
  { id: 'night', label: '🌙 Malam' },
  { id: 'sunset', label: '🌇 Sore' },
  { id: 'day', label: '☀️ Siang' },
  { id: 'auto', label: '🔄 Auto' }
];
let timeIdx = 0;
function setTimeMode(modeId) {
  const idx = timeModes.findIndex((m) => m.id === modeId);
  if (idx >= 0) timeIdx = idx;
  warung.setTimeMode(timeModes[timeIdx].id);
  const btn = document.getElementById('btn-time');
  if (btn) btn.textContent = timeModes[timeIdx].label;
}

document.getElementById('btn-time')?.addEventListener('click', () => {
  timeIdx = (timeIdx + 1) % timeModes.length;
  setTimeMode(timeModes[timeIdx].id);
});

const btnSound = document.getElementById('btn-sound');
btnSound?.addEventListener('click', () => {
  audio.ensureContext();
  const muted = audio.toggleMute();
  btnSound.textContent = muted ? '🔇 Muted' : '🔊 SFX';
});

// Unlock audio on first pointer interaction
window.addEventListener('pointerdown', () => audio.ensureContext(), { once: true });

// Greeting message
setTimeout(() => {
  keeper.say('Monggo mampir! Buka 24 jam!', 4.0);
}, 900);

// Animation Loop
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  elapsed += dt;

  // Update rush badge countdown
  if (latestState && latestState.rushUntil) {
    const rem = Math.ceil((latestState.rushUntil - Date.now()) / 1000);
    if (rem > 0) {
      elRushBadge.classList.add('show');
      elRushTimer.textContent = String(rem);
    } else {
      elRushBadge.classList.remove('show');
    }
  }

  warung.update(dt, elapsed);
  keeper.update(dt, elapsed, Boolean(latestState?.rushActive));
  effects.update(dt);

  for (let i = activeActors.length - 1; i >= 0; i--) {
    const a = activeActors[i];
    a.update(dt, elapsed);
    if (a.done) activeActors.splice(i, 1);
  }

  // Subtle camera shake / zoom on Sultan gifts
  if (camZoomTimer > 0) {
    camZoomTimer -= dt;
    controls.target.lerp(new THREE.Vector3(0, 2.3, 0.3), dt * 2.5);
  } else {
    controls.target.lerp(defaultTarget, dt * 1.2);
  }

  if (camShake > 0.002) {
    camera.position.x += (Math.random() - 0.5) * camShake;
    camera.position.y += (Math.random() - 0.5) * camShake;
    camShake = Math.max(0, camShake - dt * 0.45);
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
