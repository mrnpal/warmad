/**
 * Aktor 3D hidup: Abang Penjaga Warung, Pembeli TikTok berjalan kaki,
 * Pengendara Motor Matic ke Pertamini, partikel koin/hati/kembang api & popup Rp.
 */

import * as THREE from '/vendor/three/build/three.module.js';
import {
  createNameTagSprite,
  createSpeechBubbleSprite,
  createPopupTextSprite
} from './textures.js';

const SHIRT_COLORS = [0xe53935, 0x1e88e5, 0x43a047, 0xfb8c00, 0x8e24aa, 0x00acc1, 0xec407a, 0xfdd835];
const SKIN_COLORS = [0xf1c27d, 0xe0ac69, 0xc68642, 0xd9a066];
const PANTS_COLORS = [0x263238, 0x3949ab, 0x4e342e, 0x37474f];

export class KeeperActor {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0.05, 0.18, -0.35);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.65 }); // Red-white vibe
    const apronMat = new THREE.MeshStandardMaterial({ color: 0xffeb3b, roughness: 0.7 });
    const peciMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.85 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.42), shirtMat);
    torso.position.y = 1.1;
    torso.castShadow = true;
    this.group.add(torso);

    // Apron
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.58, 0.44), apronMat);
    apron.position.set(0, 0.96, 0.01);
    this.group.add(apron);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.46), skinMat);
    head.position.y = 1.78;
    head.castShadow = true;
    this.group.add(head);

    // Iconic Black Peci / Songkok
    const peci = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.2, 0.5), peciMat);
    peci.position.y = 2.08;
    this.group.add(peci);

    // Eyes & Mustache
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    [-0.11, 0.11].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), darkMat);
      eye.position.set(ex, 1.82, 0.24);
      this.group.add(eye);
    });
    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.03), darkMat);
    mustache.position.set(0, 1.7, 0.24);
    this.group.add(mustache);

    // Arms
    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), skinMat);
    this.leftArm.position.set(-0.46, 1.18, 0.08);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), skinMat);
    this.rightArm.position.set(0.46, 1.18, 0.08);
    this.group.add(this.rightArm);

    // Legs (mostly behind counter)
    const legMat = new THREE.MeshStandardMaterial({ color: 0x263238 });
    [-0.17, 0.17].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.24), legMat);
      leg.position.set(lx, 0.34, 0);
      this.group.add(leg);
    });

    // Overhead nametag
    const tag = createNameTagSprite('Abang Madura', { isVip: true, badge: 'PENJAGA' });
    tag.position.set(0, 2.75, 0);
    tag.scale.set(2.05, 0.45, 1);
    this.group.add(tag);

    this.speechBubble = null;
    this.speechTimer = 0;
    this.happyTimer = 0;
    this.serveTimer = 0;
    this.targetLookX = 0;

    scene.add(this.group);
  }

  say(text, duration = 3.2) {
    if (this.speechBubble) {
      this.group.remove(this.speechBubble);
      this.speechBubble.material.map.dispose();
      this.speechBubble.material.dispose();
      this.speechBubble = null;
    }
    this.speechBubble = createSpeechBubbleSprite(text, '#fffde7', '#f59e0b');
    this.speechBubble.position.set(0, 3.45, 0);
    this.group.add(this.speechBubble);
    this.speechTimer = duration;
  }

  celebrate(duration = 2.0) {
    this.happyTimer = Math.max(this.happyTimer, duration);
  }

  serve(lookX = 0) {
    this.serveTimer = 0.7;
    this.targetLookX = THREE.MathUtils.clamp(lookX, -2.2, 2.2);
  }

  update(dt, elapsed, rushActive) {
    const baseBob = Math.sin(elapsed * 2.6) * 0.03;
    let jumpY = 0;
    if (this.happyTimer > 0) {
      this.happyTimer -= dt;
      jumpY = Math.abs(Math.sin(elapsed * 11)) * 0.38;
      this.leftArm.rotation.z = -2.4 + Math.sin(elapsed * 15) * 0.3;
      this.rightArm.rotation.z = 2.4 - Math.sin(elapsed * 15) * 0.3;
      this.leftArm.rotation.x = 0;
      this.rightArm.rotation.x = 0;
    } else if (this.serveTimer > 0) {
      this.serveTimer -= dt;
      this.rightArm.rotation.x = -1.25;
      this.rightArm.rotation.z = 0.1;
      this.leftArm.rotation.z = -0.15;
    } else {
      const wave = Math.sin(elapsed * (rushActive ? 8 : 3.2));
      this.rightArm.rotation.z = 0.4 + wave * 0.25;
      this.rightArm.rotation.x = -0.35;
      this.leftArm.rotation.z = -0.15 - wave * 0.08;
      this.leftArm.rotation.x = 0;
    }

    this.group.position.y = 0.18 + baseBob + jumpY;
    this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, this.targetLookX * 0.45, dt * 3.5);
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, this.targetLookX * 0.18, dt * 4);

    if (this.speechTimer > 0) {
      this.speechTimer -= dt;
      if (this.speechTimer <= 0 && this.speechBubble) {
        this.group.remove(this.speechBubble);
        this.speechBubble.material.map.dispose();
        this.speechBubble.material.dispose();
        this.speechBubble = null;
      }
    }
  }
}

export class CustomerActor {
  constructor(scene, options) {
    this.scene = scene;
    this.done = false;
    this.nickname = options.nickname || 'Pembeli';
    this.bubbleText = options.bubbleText || '';
    this.isVip = Boolean(options.isVip);
    this.badge = options.badge || null;
    this.onArrive = options.onArrive || null;
    this.arrived = false;
    this.waitDuration = options.waitDuration || 3.4;
    this.waitTimer = 0;
    this.walkSpeed = 3.2 + Math.random() * 0.9;

    const fromLeft = options.fromLeft !== undefined ? options.fromLeft : Math.random() > 0.5;
    this.startX = fromLeft ? -12.5 : 12.5;
    this.exitX = fromLeft ? 13.0 : -13.0;
    this.slotX = options.slotX !== undefined ? options.slotX : (Math.random() - 0.5) * 3.6;
    this.slotZ = options.slotZ !== undefined ? options.slotZ : 2.15 + Math.random() * 0.65;
    this.state = 'entering'; // entering | waiting | exiting
    this.phase = Math.random() * Math.PI * 2;

    this.group = new THREE.Group();
    this.group.position.set(this.startX, 0, this.slotZ);

    const skinCol = SKIN_COLORS[Math.floor(Math.random() * SKIN_COLORS.length)];
    const shirtCol = this.isVip ? 0xffd600 : SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)];
    const pantsCol = PANTS_COLORS[Math.floor(Math.random() * PANTS_COLORS.length)];

    const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.7 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.6 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsCol, roughness: 0.8 });

    // Legs
    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.2), pantsMat);
    this.leftLeg.position.set(-0.13, 0.3, 0);
    this.leftLeg.castShadow = true;
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.2), pantsMat);
    this.rightLeg.position.set(0.13, 0.3, 0);
    this.rightLeg.castShadow = true;
    this.group.add(this.rightLeg);

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.34), shirtMat);
    body.position.y = 0.94;
    body.castShadow = true;
    this.group.add(body);

    // Arms
    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.16), skinMat);
    this.leftArm.position.set(-0.36, 0.96, 0);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.16), skinMat);
    this.rightArm.position.set(0.36, 0.96, 0);
    this.group.add(this.rightArm);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.4), skinMat);
    head.position.y = 1.52;
    head.castShadow = true;
    this.group.add(head);

    // Hair / Cap
    const hairMat = new THREE.MeshStandardMaterial({
      color: this.isVip ? 0xd32f2f : Math.random() > 0.3 ? 0x212121 : 0x4e342e
    });
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.44), hairMat);
    hair.position.y = 1.74;
    this.group.add(hair);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    [-0.09, 0.09].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), eyeMat);
      eye.position.set(ex, 1.54, 0.21);
      this.group.add(eye);
    });

    // VIP halo ring under feet
    if (this.isVip) {
      this.vipRing = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.62, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd600, side: THREE.DoubleSide })
      );
      this.vipRing.rotation.x = -Math.PI / 2;
      this.vipRing.position.y = 0.03;
      this.group.add(this.vipRing);
    }

    // Shopping bag (appears after being served)
    this.bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xff5252 })
    );
    this.bag.position.set(0.38, 0.64, 0.16);
    this.bag.visible = false;
    this.group.add(this.bag);

    // Name tag sprite
    this.nameTag = createNameTagSprite(this.nickname, { isVip: this.isVip, badge: this.badge });
    this.nameTag.position.set(0, 2.24, 0);
    this.group.add(this.nameTag);

    if (this.bubbleText) {
      this.bubble = createSpeechBubbleSprite(
        this.bubbleText,
        this.isVip ? '#fff8e1' : '#ffffff',
        this.isVip ? '#ffab00' : '#38bdf8'
      );
      this.bubble.position.set(0, 2.9, 0);
      this.group.add(this.bubble);
    } else {
      this.bubble = null;
    }

    scene.add(this.group);
  }

  update(dt, elapsed) {
    if (this.done) return;

    if (this.vipRing) {
      this.vipRing.rotation.z += dt * 2.5;
    }

    if (this.state === 'entering') {
      const dx = this.slotX - this.group.position.x;
      const step = Math.sign(dx) * this.walkSpeed * dt;
      if (Math.abs(dx) <= Math.abs(step) + 0.05) {
        this.group.position.x = this.slotX;
        this.group.rotation.y = Math.PI; // face the counter (-Z)
        this.state = 'waiting';
        if (!this.arrived) {
          this.arrived = true;
          if (this.onArrive) this.onArrive(this);
        }
      } else {
        this.group.position.x += step;
        this.group.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
        this.animateWalk(elapsed);
      }
    } else if (this.state === 'waiting') {
      this.waitTimer += dt;
      // Subtle idle bob toward counter
      this.group.position.y = Math.abs(Math.sin(elapsed * 4 + this.phase)) * 0.06;
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.leftArm.rotation.x = -0.25;
      this.rightArm.rotation.x = -0.25;
      if (this.waitTimer >= this.waitDuration) {
        this.bag.visible = true;
        this.state = 'exiting';
      }
    } else if (this.state === 'exiting') {
      const dx = this.exitX - this.group.position.x;
      const step = Math.sign(dx) * (this.walkSpeed * 1.1) * dt;
      this.group.position.x += step;
      this.group.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.animateWalk(elapsed);

      if (Math.abs(this.group.position.x - this.exitX) < 0.3) {
        this.dispose();
        this.done = true;
      }
    }
  }

  animateWalk(elapsed) {
    const s = Math.sin(elapsed * 11 + this.phase);
    this.leftLeg.rotation.x = s * 0.65;
    this.rightLeg.rotation.x = -s * 0.65;
    this.leftArm.rotation.x = -s * 0.5;
    this.rightArm.rotation.x = s * 0.5;
    this.group.position.y = Math.abs(s) * 0.08;
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      }
    });
  }
}

export class ScooterActor {
  constructor(scene, options) {
    this.scene = scene;
    this.done = false;
    this.onArrive = options.onArrive || null;
    this.arrived = false;
    this.stopX = options.stopX !== undefined ? options.stopX : -4.85;
    this.stopZ = options.stopZ !== undefined ? options.stopZ : 5.3;
    this.state = 'entering';
    this.waitTimer = 0;
    this.waitDuration = options.waitDuration || 3.2;

    this.group = new THREE.Group();
    this.group.position.set(-16, -0.15, this.stopZ);
    this.group.rotation.y = Math.PI / 2;

    const bodyCol = options.color || 0xe53935;
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.35, metalness: 0.3 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.85 });

    // Wheels
    this.wheels = [];
    [-0.55, 0.55].forEach((wz) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 14), darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(0, 0.26, wz);
      this.group.add(w);
      this.wheels.push(w);
    });

    // Scooter chassis
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 1.15), bodyMat);
    deck.position.set(0, 0.38, 0);
    deck.castShadow = true;
    this.group.add(deck);

    // Front shield & headlight
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.26), bodyMat);
    shield.position.set(0, 0.72, 0.45);
    shield.rotation.x = -0.22;
    this.group.add(shield);

    const headlight = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xfff59d })
    );
    headlight.position.set(0, 0.96, 0.56);
    this.group.add(headlight);

    // Seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.72), darkMat);
    seat.position.set(0, 0.72, -0.2);
    this.group.add(seat);

    // Rider with helmet
    const riderShirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.58, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x43a047 }) // Ojol / rider jacket vibe!
    );
    riderShirt.position.set(0, 1.08, -0.1);
    riderShirt.castShadow = true;
    this.group.add(riderShirt);

    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 14, 12),
      new THREE.MeshStandardMaterial({ color: options.isVip ? 0xffd600 : 0x2e7d32, roughness: 0.3 })
    );
    helmet.position.set(0, 1.56, -0.06);
    this.group.add(helmet);

    // Nametag & bubble
    const tag = createNameTagSprite(options.nickname || 'Pengendara', {
      isVip: Boolean(options.isVip),
      badge: options.badge || 'MOTOR'
    });
    tag.position.set(0, 2.22, 0);
    this.group.add(tag);

    if (options.bubbleText) {
      const bubble = createSpeechBubbleSprite(options.bubbleText, '#e8f5e9', '#43a047');
      bubble.position.set(0, 2.9, 0);
      this.group.add(bubble);
    }

    scene.add(this.group);
  }

  update(dt) {
    if (this.done) return;

    if (this.state === 'entering') {
      const speed = 9.5;
      this.group.position.x += speed * dt;
      this.wheels.forEach((w) => { w.rotation.x += dt * 16; });
      if (this.group.position.x >= this.stopX) {
        this.group.position.x = this.stopX;
        this.state = 'waiting';
        if (!this.arrived) {
          this.arrived = true;
          if (this.onArrive) this.onArrive(this);
        }
      }
    } else if (this.state === 'waiting') {
      this.waitTimer += dt;
      if (this.waitTimer >= this.waitDuration) {
        this.state = 'exiting';
      }
    } else if (this.state === 'exiting') {
      const speed = 11.5;
      this.group.position.x += speed * dt;
      this.wheels.forEach((w) => { w.rotation.x += dt * 20; });
      if (this.group.position.x > 18) {
        this.dispose();
        this.done = true;
      }
    }
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      }
    });
  }
}

export class EffectsManager {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.popups = [];
  }

  spawnPopup(text, x, y, z, color = '#ffd600') {
    const sprite = createPopupTextSprite(text, color);
    sprite.position.set(x, y, z);
    this.scene.add(sprite);
    this.popups.push({ sprite, age: 0, life: 1.75 });
  }

  spawnCoins(x, y, z, count = 10) {
    const geo = new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffd600 : 0xffab00 });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 3.5 + Math.random() * 4.2,
        vz: (Math.random() - 0.5) * 3.5,
        age: 0,
        life: 1.2 + Math.random() * 0.4,
        gravity: 9.8,
        spin: 8
      });
    }
  }

  spawnHearts(x, y, z, count = 6) {
    const geo = new THREE.OctahedronGeometry(0.12, 0);
    const colors = [0xff4081, 0xf50057, 0xff80ab];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x + (Math.random() - 0.5) * 2.5, y, z + (Math.random() - 0.5) * 1.2);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 1.1,
        vy: 2.0 + Math.random() * 2.2,
        vz: (Math.random() - 0.5) * 0.8,
        age: 0,
        life: 1.4 + Math.random() * 0.5,
        gravity: -0.4,
        spin: 3.5
      });
    }
  }

  spawnConfetti(x, y, z, count = 30) {
    const geo = new THREE.BoxGeometry(0.14, 0.14, 0.03);
    const colors = [0xffd600, 0xff4081, 0x00e676, 0x40c4ff, 0xff6e40, 0xffffff];
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 7.5,
        vy: 4.5 + Math.random() * 5.8,
        vz: (Math.random() - 0.5) * 6.0,
        age: 0,
        life: 2.0 + Math.random() * 0.8,
        gravity: 6.5,
        spin: 12
      });
    }
  }

  spawnFirework(x, y, z, colorHex = 0xffd600) {
    const geo = new THREE.SphereGeometry(0.09, 6, 6);
    const count = 26;
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2.8 + Math.random() * 3.8;
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffffff : colorHex,
        transparent: true,
        opacity: 1
      });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        age: 0,
        life: 1.3 + Math.random() * 0.5,
        gravity: 2.4,
        spin: 0,
        fade: true
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.spin) {
        p.mesh.rotation.x += p.spin * dt;
        p.mesh.rotation.y += p.spin * 0.8 * dt;
      }
      if (p.fade) {
        p.mesh.material.opacity = Math.max(0, 1 - p.age / p.life);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.age += dt;
      if (pop.age >= pop.life) {
        this.scene.remove(pop.sprite);
        pop.sprite.material.map.dispose();
        pop.sprite.material.dispose();
        this.popups.splice(i, 1);
        continue;
      }
      pop.sprite.position.y += dt * 1.15;
      const ratio = pop.age / pop.life;
      if (ratio > 0.65) {
        pop.sprite.material.opacity = Math.max(0, 1 - (ratio - 0.65) / 0.35);
      }
    }
  }
}
