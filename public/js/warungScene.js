/**
 * Environment 3D Warung Madura menggunakan Three.js:
 * bangunan kios, etalase kaca, toples kerupuk, kulkas minuman, rentengan kopi,
 * rak bensin eceran + Pertamini, tabung gas melon 3kg, galon, kursi plastik,
 * tiang listrik, pohon, jalanan, sistem level upgrade & siklus siang/malam.
 */

import * as THREE from '/vendor/three/build/three.module.js';
import {
  createMainBannerTexture,
  createSideBannerTexture,
  createSultanSignTexture,
  createAsphaltTexture,
  createPavingTexture,
  createTileWallTexture,
  createAwningStripeTexture,
  createCorrugatedTexture,
  createSachetStripTexture,
  createFridgeFrontTexture
} from './textures.js';

export class WarungScene {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);

    this.hangingStrips = [];
    this.lanterns = [];
    this.upgradeGroups = { 2: new THREE.Group(), 3: new THREE.Group(), 4: new THREE.Group(), 5: new THREE.Group() };
    this.timeMode = 'night'; // night | sunset | day | auto
    this.rushActive = false;
    this.currentLevel = 1;
    this.sultanSpot = null;
    this.bulbLights = [];
    this.neonMats = [];
    this.skyTime = 0;

    this.buildLighting();
    this.buildEnvironment();
    this.buildWarungBuilding();
    this.buildInteriorAndEtalase();
    this.buildPertaminiAndGas();
    this.buildStreetProps();
    this.buildUpgrades();

    this.setTimeMode('night');
    this.setLevel(1);
  }

  buildLighting() {
    this.hemiLight = new THREE.HemisphereLight(0x6d84b4, 0x2a1f18, 0.72);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffe1b5, 0.85);
    this.dirLight.position.set(10, 16, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(2048, 2048);
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 48;
    const d = 14;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.bias = -0.0005;
    this.scene.add(this.dirLight);

    // Warm main kiosk bulb lights
    const mainWarm = new THREE.PointLight(0xffd27a, 18, 16, 1.5);
    mainWarm.position.set(0, 3.2, 1.1);
    this.root.add(mainWarm);
    this.bulbLights.push(mainWarm);

    const sideWarm = new THREE.PointLight(0xffca63, 12, 12, 1.6);
    sideWarm.position.set(-4.2, 2.9, 1.6);
    this.root.add(sideWarm);
    this.bulbLights.push(sideWarm);

    // Cool beverage fridge spill light
    const fridgeLight = new THREE.PointLight(0x4fc3f7, 7, 7, 1.6);
    fridgeLight.position.set(2.4, 1.8, -0.3);
    this.root.add(fridgeLight);

    // Street lamp light
    this.streetLampLight = new THREE.PointLight(0xffb74d, 16, 18, 1.4);
    this.streetLampLight.position.set(7.2, 5.4, 2.2);
    this.root.add(this.streetLampLight);
  }

  buildEnvironment() {
    // Ground / sidewalk paving
    const pavingTex = createPavingTexture();
    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.25, 11),
      new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 0.9 })
    );
    sidewalk.position.set(0, -0.125, -0.8);
    sidewalk.receiveShadow = true;
    this.root.add(sidewalk);

    // Iconic black-white street curb
    const curbGroup = new THREE.Group();
    for (let i = -16; i <= 16; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xeeeeee : 0x22252a,
        roughness: 0.85
      });
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.24, 0.28), mat);
      block.position.set(i * 1.06, -0.1, 4.65);
      block.receiveShadow = true;
      curbGroup.add(block);
    }
    this.root.add(curbGroup);

    // Asphalt Road
    const asphaltTex = createAsphaltTexture();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(42, 7.5),
      new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.95 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -0.22, 8.4);
    road.receiveShadow = true;
    this.root.add(road);

    // Background distant Indonesian shop-houses / ruko silhouettes
    const rukoData = [
      { x: -11.5, w: 6.2, h: 6.5, col: 0x3b4252 },
      { x: -6.2, w: 4.5, h: 5.2, col: 0x434c5e },
      { x: 6.6, w: 4.8, h: 5.8, col: 0x3c4858 },
      { x: 11.8, w: 5.6, h: 7.2, col: 0x2e3440 }
    ];
    rukoData.forEach((r) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(r.w, r.h, 3.2),
        new THREE.MeshStandardMaterial({ color: r.col, roughness: 0.9 })
      );
      box.position.set(r.x, r.h / 2 - 0.1, -5.8);
      box.receiveShadow = true;
      this.root.add(box);

      // Warm lit windows on background buildings
      const winMat = new THREE.MeshBasicMaterial({ color: 0xffd180 });
      for (let wx = -1; wx <= 1; wx += 2) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.95), winMat);
        win.position.set(r.x + wx * 1.1, r.h * 0.62, -4.18);
        this.root.add(win);
      }
    });

    // Night starfield
    const starGeo = new THREE.BufferGeometry();
    const starPts = [];
    for (let i = 0; i < 240; i++) {
      starPts.push(
        (Math.random() - 0.5) * 60,
        8 + Math.random() * 20,
        -12 - Math.random() * 20
      );
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
    this.stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfff8e1, size: 0.14, transparent: true, opacity: 0.85 })
    );
    this.scene.add(this.stars);
  }

  buildWarungBuilding() {
    const wallTex = createTileWallTexture();
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.72 });

    // Floor platform inside kiosk (slightly elevated ceramic floor)
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.18, 4.1),
      new THREE.MeshStandardMaterial({ color: 0xd7ccc8, roughness: 0.6 })
    );
    floor.position.set(0, 0.09, -1.2);
    floor.receiveShadow = true;
    this.root.add(floor);

    // Back wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 0.25), wallMat);
    backWall.position.set(0, 1.85, -3.15);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.root.add(backWall);

    // Left wall & right wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 4.0), wallMat);
    leftWall.position.set(-3.3, 1.85, -1.25);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.root.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 4.0), wallMat);
    rightWall.position.set(3.3, 1.85, -1.25);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.root.add(rightWall);

    // Front support steel poles
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x1565c0, metalness: 0.4, roughness: 0.45 });
    [-3.25, 3.25].forEach((px) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.6, 12), poleMat);
      pole.position.set(px, 1.8, 1.85);
      pole.castShadow = true;
      this.root.add(pole);
    });

    // Extended left pole for Pertamini canopy
    const leftExtPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 12), poleMat);
    leftExtPole.position.set(-5.7, 1.7, 1.7);
    leftExtPole.castShadow = true;
    this.root.add(leftExtPole);

    // Corrugated zinc roof (atap seng)
    const roofTex = createCorrugatedTexture();
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofTex,
      color: 0xcfd8dc,
      roughness: 0.55,
      metalness: 0.45
    });
    const mainRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 6.2), roofMat);
    mainRoof.position.set(-1.1, 3.72, -0.65);
    mainRoof.rotation.x = 0.12;
    mainRoof.castShadow = true;
    mainRoof.receiveShadow = true;
    this.root.add(mainRoof);

    // Striped canopy valence along front edge
    const awningTex = createAwningStripeTexture();
    const valence = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 0.42, 0.08),
      new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.7 })
    );
    valence.position.set(-1.1, 3.22, 2.38);
    valence.castShadow = true;
    this.root.add(valence);

    // ICONIC Main Spanduk: WARUNG MADURA 24 JAM
    const bannerTex = createMainBannerTexture();
    const bannerMat = new THREE.MeshStandardMaterial({
      map: bannerTex,
      emissive: 0xffffff,
      emissiveMap: bannerTex,
      emissiveIntensity: 0.36,
      roughness: 0.55
    });
    this.neonMats.push(bannerMat);
    const banner = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.65, 0.12), bannerMat);
    banner.position.set(0, 4.48, 1.98);
    banner.castShadow = true;
    this.root.add(banner);

    // Side vertical banners
    const bensinBannerTex = createSideBannerTexture('bensin');
    const bensinBannerMat = new THREE.MeshStandardMaterial({
      map: bensinBannerTex,
      emissive: 0xffffff,
      emissiveMap: bensinBannerTex,
      emissiveIntensity: 0.25,
      roughness: 0.6
    });
    this.neonMats.push(bensinBannerMat);
    const bensinBanner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.1, 0.06), bensinBannerMat);
    bensinBanner.position.set(-5.7, 2.2, 1.75);
    this.root.add(bensinBanner);

    const sembakoBannerTex = createSideBannerTexture('sembako');
    const sembakoBannerMat = new THREE.MeshStandardMaterial({
      map: sembakoBannerTex,
      emissive: 0xffffff,
      emissiveMap: sembakoBannerTex,
      emissiveIntensity: 0.25,
      roughness: 0.6
    });
    this.neonMats.push(sembakoBannerMat);
    const sembakoBanner = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.1, 0.06), sembakoBannerMat);
    sembakoBanner.position.set(3.48, 2.2, 1.85);
    this.root.add(sembakoBanner);

    // Hanging glowing bulbs under canopy
    [-2.0, 0, 2.0, -4.4].forEach((bx) => {
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6),
        new THREE.MeshBasicMaterial({ color: 0x111111 })
      );
      cord.position.set(bx, 3.2, 1.2);
      this.root.add(cord);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
      );
      bulb.position.set(bx, 2.94, 1.2);
      this.root.add(bulb);
    });
  }

  buildInteriorAndEtalase() {
    // Back wooden shelving stocked with colorful groceries & mie boxes
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.75 });
    for (let i = 0; i < 4; i++) {
      const y = 0.75 + i * 0.68;
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.08, 0.65), shelfMat);
      shelf.position.set(-0.75, y, -2.7);
      this.root.add(shelf);

      // Populate shelf with colorful item boxes
      const colors = [0xe53935, 0xfdd835, 0x43a047, 0x1e88e5, 0xfb8c00, 0x8e24aa, 0xffffff];
      for (let j = 0; j < 10; j++) {
        const w = 0.34 + (j % 2) * 0.07;
        const h = 0.32 + ((i + j) % 3) * 0.09;
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, 0.34),
          new THREE.MeshStandardMaterial({
            color: colors[(i * 3 + j) % colors.length],
            roughness: 0.55
          })
        );
        box.position.set(-2.85 + j * 0.44, y + 0.04 + h / 2, -2.68);
        this.root.add(box);
      }
    }

    // Glowing Beverage Fridge (Kulkas Minuman) inside right corner
    const fridgeTex = createFridgeFrontTexture();
    const fridgeBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 2.35, 0.95),
      [
        new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({
          map: fridgeTex,
          emissive: 0x81d4fa,
          emissiveMap: fridgeTex,
          emissiveIntensity: 0.55,
          roughness: 0.2
        }),
        new THREE.MeshStandardMaterial({ color: 0xeceff1, roughness: 0.4 })
      ]
    );
    fridgeBody.position.set(2.45, 1.35, -2.45);
    fridgeBody.castShadow = true;
    this.root.add(fridgeBody);

    // Front Serving Counter + Etalase Kaca
    const counterBase = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.85, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.65 })
    );
    counterBase.position.set(0, 0.58, 0.58);
    counterBase.castShadow = true;
    counterBase.receiveShadow = true;
    this.root.add(counterBase);

    // Yellow trim strip on front counter
    const counterTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.44, 0.14, 0.98),
      new THREE.MeshStandardMaterial({ color: 0xffeb3b, roughness: 0.5 })
    );
    counterTrim.position.set(0, 0.98, 0.58);
    this.root.add(counterTrim);

    // Glass Display Case (Etalase Kaca) on left-center of counter
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe1f5fe,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.1
    });
    const etalase = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.72, 0.78), glassMat);
    etalase.position.set(-1.35, 1.4, 0.6);
    this.root.add(etalase);

    // Chrome edges on etalase
    const frameEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.12, 0.74, 0.8)),
      new THREE.LineBasicMaterial({ color: 0xcfd8dc })
    );
    frameEdges.position.copy(etalase.position);
    this.root.add(frameEdges);

    // Items inside Etalase (cigarette/candy/gorengan packs)
    const snackCols = [0xffeb3b, 0xe53935, 0x43a047, 0xff9800, 0x29b6f6, 0xec407a];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 7; c++) {
        const pack = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.18, 0.32),
          new THREE.MeshStandardMaterial({ color: snackCols[(r + c) % snackCols.length], roughness: 0.5 })
        );
        pack.position.set(-2.55 + c * 0.4, 1.15 + r * 0.28, 0.62);
        this.root.add(pack);
      }
    }

    // Iconic Toples Kerupuk (3 glass jars with colorful lids on right side of counter)
    const lidColors = [0xd32f2f, 0xfdd835, 0x1e88e5];
    [1.45, 2.0, 2.55].forEach((tx, idx) => {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.46, 16),
        new THREE.MeshStandardMaterial({ color: 0xfff8e1, transparent: true, opacity: 0.72, roughness: 0.15 })
      );
      jar.position.set(tx, 1.28, 0.6);
      this.root.add(jar);

      // Kerupuk puffs inside
      for (let k = 0; k < 4; k++) {
        const krupuk = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.08, 0),
          new THREE.MeshStandardMaterial({ color: idx === 1 ? 0xffe0b2 : 0xfff59d, roughness: 0.9 })
        );
        krupuk.position.set(tx + (Math.random() - 0.5) * 0.12, 1.16 + k * 0.08, 0.6 + (Math.random() - 0.5) * 0.1);
        this.root.add(krupuk);
      }

      const lid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.215, 0.215, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: lidColors[idx], roughness: 0.4 })
      );
      lid.position.set(tx, 1.54, 0.6);
      this.root.add(lid);
    });

    // Hanging Sachet Strips (Rentengan Kopi / Minuman / Shampoo)
    const palettes = [
      ['#6d4c41', '#ffca28', '#d32f2f', '#ffffff'],
      ['#00acc1', '#ffeb3b', '#1e88e5', '#43a047'],
      ['#e53935', '#ff9800', '#ffd600', '#8e24aa'],
      ['#43a047', '#ffffff', '#00e676', '#fbc02d']
    ];
    for (let i = 0; i < 10; i++) {
      const stripTex = createSachetStripTexture(palettes[i % palettes.length]);
      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(0.32, 1.05),
        new THREE.MeshStandardMaterial({ map: stripTex, transparent: true, side: THREE.DoubleSide })
      );
      const sx = -2.75 + i * 0.61;
      strip.position.set(sx, 2.55, 1.65);
      strip.userData = { baseRotZ: (Math.random() - 0.5) * 0.05, phase: Math.random() * Math.PI * 2 };
      this.root.add(strip);
      this.hangingStrips.push(strip);
    }

    // Old-school wooden cash box on counter
    const cashBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.65 })
    );
    cashBox.position.set(0.65, 1.16, 0.58);
    this.root.add(cashBox);
  }

  buildPertaminiAndGas() {
    // Wooden Rack for Bensin Eceran (1L glass bottles on left side)
    const rackWood = new THREE.MeshStandardMaterial({ color: 0x795548, roughness: 0.8 });
    const rackGroup = new THREE.Group();
    rackGroup.position.set(-4.35, 0, 0.75);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 0.5), rackWood);
    frame.position.set(0, 0.68, 0);
    frame.castShadow = true;
    rackGroup.add(frame);

    // 1L Glass Fuel Bottles (Pertalite green/yellow, Pertamax amber/blue)
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 4; i++) {
        const isMax = i === 3;
        const bottleLiquid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.09, 0.34, 12),
          new THREE.MeshStandardMaterial({
            color: isMax ? 0x00b0ff : 0xc6ff00,
            emissive: isMax ? 0x004d73 : 0x33691e,
            emissiveIntensity: 0.35,
            transparent: true,
            opacity: 0.86,
            roughness: 0.15
          })
        );
        bottleLiquid.position.set(-0.5 + i * 0.33, 0.45 + row * 0.65, 0.12);
        rackGroup.add(bottleLiquid);

        const neck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.055, 0.16, 10),
          new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
        );
        neck.position.set(bottleLiquid.position.x, bottleLiquid.position.y + 0.24, 0.12);
        rackGroup.add(neck);
      }
    }
    this.root.add(rackGroup);

    // Iconic Pertamini Digital Box Pump
    const pumpGroup = new THREE.Group();
    pumpGroup.position.set(-5.35, 0, 0.9);
    const pumpBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 1.85, 0.65),
      new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.45, metalness: 0.2 })
    );
    pumpBase.position.set(0, 0.93, 0);
    pumpBase.castShadow = true;
    pumpGroup.add(pumpBase);

    const pumpTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.36, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x1565c0, roughness: 0.4 })
    );
    pumpTop.position.set(0, 1.98, 0);
    pumpGroup.add(pumpTop);

    const screenMat = new THREE.MeshBasicMaterial({ color: 0x00e676 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), screenMat);
    screen.position.set(0, 1.38, 0.335);
    pumpGroup.add(screen);
    this.root.add(pumpGroup);

    // Stacked Gas LPG 3kg ("Gas Melon" bright green tanks!)
    const addGasTank = (x, y, z) => {
      const tank = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0x66bb6a, roughness: 0.4, metalness: 0.25 })
      );
      body.scale.set(1, 1.18, 1);
      body.position.y = 0.28;
      body.castShadow = true;
      tank.add(body);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.4 })
      );
      collar.position.y = 0.54;
      tank.add(collar);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10),
        new THREE.MeshStandardMaterial({ color: 0xd32f2f })
      );
      cap.position.y = 0.6;
      tank.add(cap);

      tank.position.set(x, y, z);
      this.root.add(tank);
    };

    addGasTank(3.85, 0, 0.35);
    addGasTank(4.38, 0, 0.35);
    addGasTank(4.11, 0.56, 0.35);

    // Blue Water Gallons (Galon Air)
    const addGalon = (x, y, z) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.21, 0.52, 14),
        new THREE.MeshStandardMaterial({ color: 0x29b6f6, transparent: true, opacity: 0.85, roughness: 0.18 })
      );
      body.position.y = 0.26;
      body.castShadow = true;
      g.add(body);
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.18, 0.16, 12),
        new THREE.MeshStandardMaterial({ color: 0x0288d1, transparent: true, opacity: 0.88 })
      );
      top.position.y = 0.58;
      g.add(top);
      g.position.set(x, y, z);
      this.root.add(g);
    };

    addGalon(3.85, 0, 1.05);
    addGalon(4.38, 0, 1.05);
    addGalon(4.9, 0, 1.05);
  }

  buildStreetProps() {
    // Iconic plastic stools (kursi plastik biru & merah)
    const addStool = (x, z, color) => {
      const stool = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), mat);
      top.position.y = 0.48;
      top.castShadow = true;
      stool.add(top);
      [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.48, 8), mat);
        leg.position.set(lx, 0.24, lz);
        stool.add(leg);
      });
      stool.position.set(x, 0, z);
      this.root.add(stool);
    };
    addStool(2.55, 2.75, 0x1e88e5);
    addStool(3.25, 2.85, 0xe53935);
    addStool(-2.65, 2.75, 0x1e88e5);

    // Street Lamp Post (Tiang Lampu Jalan)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.6, roughness: 0.4 });
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.8, 12), poleMat);
    lampPost.position.set(7.2, 2.9, 1.8);
    lampPost.castShadow = true;
    this.root.add(lampPost);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.5), poleMat);
    arm.position.set(7.2, 5.75, 2.45);
    this.root.add(arm);

    const lampHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.14, 0.65),
      new THREE.MeshBasicMaterial({ color: 0xffe082 })
    );
    lampHead.position.set(7.2, 5.65, 3.0);
    this.root.add(lampHead);

    // Decorative Indonesian shade tree on far left
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.34, 2.8, 10),
      new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 })
    );
    trunk.position.set(-8.1, 1.4, 0.2);
    trunk.castShadow = true;
    this.root.add(trunk);

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.85 });
    [[0, 3.4, 0, 1.55], [-0.95, 2.95, 0.5, 1.05], [0.9, 3.0, -0.4, 1.1], [0.1, 4.1, 0.2, 1.0]].forEach(
      ([fx, fy, fz, fr]) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(fr, 1), foliageMat);
        puff.position.set(-8.1 + fx, fy, 0.2 + fz);
        puff.castShadow = true;
        this.root.add(puff);
      }
    );
  }

  buildUpgrades() {
    // Level 2: String of warm festive lights across the front awning
    const g2 = this.upgradeGroups[2];
    const bulbColors = [0xffeb3b, 0xff5252, 0x00e676, 0x40c4ff];
    for (let i = 0; i < 12; i++) {
      const bx = -5.4 + i * 0.82;
      const by = 2.95 - Math.sin((i / 11) * Math.PI) * 0.22;
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] })
      );
      lantern.position.set(bx, by, 2.42);
      g2.add(lantern);
      this.lanterns.push(lantern);
    }
    this.root.add(g2);

    // Level 3: Extra stacked Gas Melon & glowing Pertamini rooftop halo bar
    const g3 = this.upgradeGroups[3];
    const extraGasBar = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.16, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x00e676 })
    );
    extraGasBar.position.set(-4.5, 3.65, 2.1);
    g3.add(extraGasBar);

    for (let i = 0; i < 3; i++) {
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.56, 14),
        new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.4 })
      );
      tank.position.set(4.95 + i * 0.52, 0.28, 0.35);
      g3.add(tank);
    }
    this.root.add(g3);

    // Level 4: Dual neon vertical tubes on roof corners
    const g4 = this.upgradeGroups[4];
    [-3.65, 3.65].forEach((nx, i) => {
      const neon = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 1.8, 0.14),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff4081 : 0x00e5ff })
      );
      neon.position.set(nx, 4.45, 2.02);
      g4.add(neon);
    });
    this.root.add(g4);

    // Level 5: Giant Golden Sultan Rooftop Sign & Rotating Spotlight!
    const g5 = this.upgradeGroups[5];
    const sultanTex = createSultanSignTexture();
    const sultanMat = new THREE.MeshStandardMaterial({
      map: sultanTex,
      emissive: 0xffffff,
      emissiveMap: sultanTex,
      emissiveIntensity: 0.65
    });
    this.neonMats.push(sultanMat);
    const sultanSign = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 0.18), sultanMat);
    sultanSign.position.set(0, 6.05, 1.6);
    g5.add(sultanSign);

    this.sultanSpot = new THREE.SpotLight(0xffd600, 14, 24, Math.PI / 5, 0.5, 1);
    this.sultanSpot.position.set(0, 9.5, 5.5);
    this.sultanSpot.target.position.set(0, 1.2, 0.8);
    g5.add(this.sultanSpot);
    g5.add(this.sultanSpot.target);
    this.root.add(g5);
  }

  setLevel(level) {
    this.currentLevel = Math.max(1, Math.min(5, Number(level) || 1));
    [2, 3, 4, 5].forEach((lv) => {
      this.upgradeGroups[lv].visible = this.currentLevel >= lv;
    });
  }

  setRushActive(active) {
    this.rushActive = Boolean(active);
  }

  setTimeMode(mode) {
    this.timeMode = mode || 'night';
    this.applyAtmosphere(this.timeMode);
  }

  applyAtmosphere(preset) {
    if (preset === 'day') {
      this.scene.background = new THREE.Color(0x87ceeb);
      this.scene.fog = new THREE.FogExp2(0xb3e5fc, 0.015);
      this.hemiLight.color.setHex(0xffffff);
      this.hemiLight.groundColor.setHex(0x8d6e63);
      this.hemiLight.intensity = 1.15;
      this.dirLight.color.setHex(0xfff8e1);
      this.dirLight.intensity = 1.45;
      this.dirLight.position.set(12, 18, 10);
      this.streetLampLight.intensity = 1;
      this.stars.visible = false;
      this.neonMats.forEach((m) => { m.emissiveIntensity = 0.08; });
    } else if (preset === 'sunset') {
      this.scene.background = new THREE.Color(0x4a2545);
      this.scene.fog = new THREE.FogExp2(0x6d3b47, 0.018);
      this.hemiLight.color.setHex(0xffab91);
      this.hemiLight.groundColor.setHex(0x3e2723);
      this.hemiLight.intensity = 0.9;
      this.dirLight.color.setHex(0xff8a65);
      this.dirLight.intensity = 1.2;
      this.dirLight.position.set(-14, 7, 10);
      this.streetLampLight.intensity = 10;
      this.stars.visible = true;
      this.stars.material.opacity = 0.35;
      this.neonMats.forEach((m) => { m.emissiveIntensity = 0.32; });
    } else {
      // Cozy vibrant Indonesian night 24-jam vibe
      this.scene.background = new THREE.Color(0x11172a);
      this.scene.fog = new THREE.FogExp2(0x11172a, 0.02);
      this.hemiLight.color.setHex(0x5c76a8);
      this.hemiLight.groundColor.setHex(0x281c14);
      this.hemiLight.intensity = 0.68;
      this.dirLight.color.setHex(0x9fb8ff);
      this.dirLight.intensity = 0.55;
      this.dirLight.position.set(8, 14, 12);
      this.streetLampLight.intensity = 18;
      this.stars.visible = true;
      this.stars.material.opacity = 0.9;
      this.neonMats.forEach((m) => { m.emissiveIntensity = 0.45; });
    }
  }

  update(dt, elapsed) {
    // Gentle breeze swaying hanging sachet strips
    for (const s of this.hangingStrips) {
      s.rotation.z = s.userData.baseRotZ + Math.sin(elapsed * 2.1 + s.userData.phase) * 0.06;
    }

    // Subtle warm bulb flicker or festive Rush pulsing
    const pulse = this.rushActive ? Math.sin(elapsed * 12) * 0.5 + 0.5 : Math.sin(elapsed * 3) * 0.06 + 0.94;
    this.bulbLights.forEach((l, idx) => {
      if (this.rushActive) {
        l.intensity = 16 + pulse * 14;
        l.color.setHex(idx % 2 === 0 ? 0xffd600 : 0xff6e40);
      } else {
        l.intensity = (idx === 0 ? 18 : 12) * pulse;
        l.color.setHex(0xffd27a);
      }
    });

    // Level 2 festive lanterns pulse
    if (this.lanterns.length && this.upgradeGroups[2].visible) {
      this.lanterns.forEach((ln, idx) => {
        const s = this.rushActive ? 1.15 + Math.sin(elapsed * 10 + idx) * 0.25 : 1 + Math.sin(elapsed * 2.5 + idx) * 0.06;
        ln.scale.setScalar(s);
      });
    }

    // Level 5 Sultan spotlight sweep
    if (this.sultanSpot && this.upgradeGroups[5].visible) {
      this.sultanSpot.target.position.x = Math.sin(elapsed * 1.4) * 3.8;
    }

    // Auto time cycle
    if (this.timeMode === 'auto') {
      this.skyTime += dt * 0.04;
      const phase = Math.sin(this.skyTime);
      if (phase > 0.35) this.applyAtmosphere('day');
      else if (phase > -0.25) this.applyAtmosphere('sunset');
      else this.applyAtmosphere('night');
    }
  }
}
