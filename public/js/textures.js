/**
 * Generator tekstur prosedural (CanvasTexture) khas Warung Madura:
 * spanduk 24 jam, bensin eceran, keramik, aspal, etalase, nametag, dan balon chat.
 */

import * as THREE from '/vendor/three/build/three.module.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createMainBannerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Iconic bright yellow-red-blue Warung Madura banner
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bgGrad.addColorStop(0, '#d32f2f');
  bgGrad.addColorStop(0.56, '#b71c1c');
  bgGrad.addColorStop(0.57, '#0d47a1');
  bgGrad.addColorStop(1, '#1565c0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 256);

  // Outer yellow frame
  ctx.strokeStyle = '#ffeb3b';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1010, 242);

  // Subtle diagonal stripes in corner
  ctx.fillStyle = 'rgba(255,235,59,0.14)';
  for (let i = -200; i < 1200; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 20, 0);
    ctx.lineTo(i - 40, 145);
    ctx.lineTo(i - 60, 145);
    ctx.closePath();
    ctx.fill();
  }

  // Main Title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 84px "Arial Black", Impact, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#2b0000';
  ctx.strokeText('WARUNG MADURA', 420, 82);
  ctx.fillStyle = '#ffeb3b';
  ctx.fillText('WARUNG MADURA', 420, 82);

  // 24 JAM Badge on the right
  ctx.save();
  roundRect(ctx, 795, 24, 198, 104, 18);
  ctx.fillStyle = '#ffeb3b';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#d32f2f';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.fillText('24', 894, 60);
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.fillStyle = '#0d47a1';
  ctx.fillText('JAM', 894, 102);
  ctx.restore();

  // Middle tagline
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('★ BUKA TERUS • TUTUP CUMA PAS KIAMAT ★', 512, 178);

  // Bottom item list
  ctx.fillStyle = '#ffeb3b';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('BENSIN ECERAN • GAS LPG 3KG • MIE • KOPI • PULSA • GALON • ES', 512, 222);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createSideBannerTexture(type = 'bensin') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (type === 'bensin') {
    ctx.fillStyle = '#1b5e20';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#fdd835';
    ctx.fillRect(0, 0, 256, 120);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 502);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d32f2f';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText('PERTAMINI', 128, 56);
    ctx.fillStyle = '#1b5e20';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('BENSIN ECERAN', 128, 96);

    ctx.fillStyle = '#ffeb3b';
    ctx.font = '900 38px "Arial Black", sans-serif';
    ctx.fillText('PERTALITE', 128, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('MURNI 100%', 128, 255);

    ctx.fillStyle = '#4fc3f7';
    ctx.font = '900 38px "Arial Black", sans-serif';
    ctx.fillText('PERTAMAX', 128, 345);
    ctx.fillStyle = '#ffeb3b';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('FULL TANK', 128, 415);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText('BUKA 24 JAM', 128, 468);
  } else {
    ctx.fillStyle = '#01579b';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#ff6f00';
    ctx.fillRect(0, 0, 256, 118);
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 502);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px "Arial Black", sans-serif';
    ctx.fillText('SEDIA', 128, 52);
    ctx.font = '900 32px "Arial Black", sans-serif';
    ctx.fillText('KOMPLIT!', 128, 94);

    const lines = [
      { txt: 'GAS LPG 3KG', col: '#69f0ae', y: 185 },
      { txt: 'AIR GALON', col: '#40c4ff', y: 245 },
      { txt: 'PULSA & DATA', col: '#ffeb3b', y: 305 },
      { txt: 'TOKEN PLN', col: '#ffd54f', y: 365 },
      { txt: 'KOPI & MIE', col: '#ffffff', y: 425 },
      { txt: 'ROKOK • ES', col: '#ff8a80', y: 472 }
    ];
    lines.forEach((l) => {
      ctx.fillStyle = l.col;
      ctx.font = '900 28px "Arial Black", sans-serif';
      ctx.fillText(l.txt, 128, l.y);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSultanSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1b0029';
  ctx.fillRect(0, 0, 768, 160);
  const border = ctx.createLinearGradient(0, 0, 768, 0);
  border.addColorStop(0, '#ffd600');
  border.addColorStop(0.5, '#ff4081');
  border.addColorStop(1, '#ffd600');
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 754, 146);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 58px "Arial Black", sans-serif';
  ctx.fillStyle = '#ffd600';
  ctx.fillText('👑 WARUNG SULTAN 24 JAM 👑', 384, 68);
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillStyle = '#ff80ab';
  ctx.fillText('LEVEL MAKSIMAL • REJEKI NGALIR TERUS', 384, 122);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#262930';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 30 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Yellow dashed road divider
  ctx.fillStyle = '#e0b83a';
  ctx.fillRect(0, 248, 210, 14);
  ctx.fillRect(276, 248, 210, 14);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

export function createPavingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#8b8378';
  ctx.fillRect(0, 0, 256, 256);

  const bw = 64;
  const bh = 32;
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 32;
    for (let col = -1; col < 5; col++) {
      const shade = 128 + ((row * 7 + col * 13) % 24) - 12;
      ctx.fillStyle = `rgb(${shade + 6}, ${shade + 1}, ${shade - 8})`;
      ctx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 2);
  return tex;
}

export function createTileWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Iconic warm yellow upper wall, blue/white ceramic lower wall
  ctx.fillStyle = '#ffd54f';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#d32f2f';
  ctx.fillRect(0, 128, 256, 14);
  ctx.fillStyle = '#eceff1';
  ctx.fillRect(0, 142, 256, 114);

  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 142);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 142; y <= 256; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createAwningStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const colors = ['#d32f2f', '#ffffff', '#1565c0', '#ffeb3b'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(i * 32, 0, 32, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

export function createCorrugatedTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 24) * 0.5 + 0.5;
    const base = 115 + Math.floor(wave * 55);
    ctx.fillStyle = `rgb(${base + 10}, ${base + 12}, ${base + 18})`;
    ctx.fillRect(x, 0, 1, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

export function createSachetStripTexture(palette = ['#e53935', '#ffd600', '#1e88e5', '#43a047']) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 64, 256);
  for (let i = 0; i < 6; i++) {
    const y = i * 42 + 2;
    const col = palette[i % palette.length];
    ctx.fillStyle = col;
    roundRect(ctx, 8, y, 48, 36, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillRect(14, y + 8, 36, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(16, y + 21, 32, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFridgeFrontTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0d2238';
  ctx.fillRect(0, 0, 256, 512);

  // Header logo
  ctx.fillStyle = '#00b0ff';
  ctx.fillRect(8, 8, 240, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MINUMAN DINGIN', 128, 46);

  // Shelves of glowing bottles
  const bottleColors = ['#e53935', '#00e676', '#ffeb3b', '#29b6f6', '#ff9100', '#ab47bc'];
  for (let row = 0; row < 5; row++) {
    const shelfY = 82 + row * 82;
    ctx.fillStyle = 'rgba(180,235,255,0.16)';
    ctx.fillRect(14, shelfY, 228, 70);
    for (let col = 0; col < 6; col++) {
      const bx = 22 + col * 36;
      const bc = bottleColors[(row + col) % bottleColors.length];
      ctx.fillStyle = bc;
      roundRect(ctx, bx, shelfY + 18, 24, 48, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 7, shelfY + 11, 10, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(bx + 4, shelfY + 28, 16, 12);
    }
    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(10, shelfY + 68, 236, 6);
  }

  ctx.strokeStyle = '#eceff1';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 502);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNameTagSprite(name, options = {}) {
  const { isVip = false, badge = null } = options;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 112);

  const displayName = String(name || 'Pembeli').slice(0, 18);
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  const textW = Math.min(360, ctx.measureText(displayName).width);
  const pillW = Math.max(180, textW + 96);
  const pillX = (512 - pillW) / 2;

  roundRect(ctx, pillX, 18, pillW, 68, 34);
  ctx.fillStyle = isVip ? 'rgba(255, 193, 7, 0.96)' : 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isVip ? '#fff59d' : 'rgba(255, 235, 59, 0.8)';
  ctx.stroke();

  // Circle avatar initial
  const avX = pillX + 36;
  ctx.beginPath();
  ctx.arc(avX, 52, 23, 0, Math.PI * 2);
  const avatarColors = ['#ef5350', '#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da'];
  const hash = displayName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  ctx.fillStyle = isVip ? '#b71c1c' : avatarColors[hash % avatarColors.length];
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((displayName[0] || 'P').toUpperCase(), avX, 53);

  ctx.textAlign = 'left';
  ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = isVip ? '#1b0000' : '#ffffff';
  ctx.fillText(displayName, avX + 32, 53);

  if (badge) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px Arial, sans-serif';
    roundRect(ctx, 180, 0, 152, 28, 14);
    ctx.fillStyle = '#d32f2f';
    ctx.fill();
    ctx.fillStyle = '#ffeb3b';
    ctx.fillText(badge, 256, 15);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.35, 0.52, 1);
  sprite.renderOrder = 20;
  return sprite;
}

export function createSpeechBubbleSprite(text, bgColor = '#fffde7', borderColor = '#f59e0b') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 148);
  const msg = String(text || '').slice(0, 34);

  roundRect(ctx, 24, 14, 464, 96, 26);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Bubble pointer tail
  ctx.beginPath();
  ctx.moveTo(238, 108);
  ctx.lineTo(256, 138);
  ctx.lineTo(274, 108);
  ctx.closePath();
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 31px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(msg, 256, 62, 428);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.55, 0.74, 1);
  sprite.renderOrder = 22;
  return sprite;
}

export function createPopupTextSprite(text, color = '#ffd600') {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px "Arial Black", sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#1b1100';
  ctx.strokeText(text, 192, 48);
  ctx.fillStyle = color;
  ctx.fillText(text, 192, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.1, 0.52, 1);
  sprite.renderOrder = 30;
  return sprite;
}
