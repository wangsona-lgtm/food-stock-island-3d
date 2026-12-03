import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HEX_R, HEX_SPACING, ISLANDS } from './data.js';

export function axialToWorld(q, r) {
  const x = HEX_SPACING * Math.sqrt(3) * (q + r / 2);
  const z = HEX_SPACING * 1.5 * r;
  return new THREE.Vector3(x, 0, z);
}

export function createWorld(scene, env, renderer, { onLoaded } = {}) {
  const islandMeshes = [];
  const islandCenters = new Map();
  const adjacency = new Map();
  const rotatingProps = [];
  const ferrisWheels = [];
  const ferrisPods = [];
  const viaductCars = [];

  ISLANDS.forEach((isl) => {
    islandCenters.set(isl.id, axialToWorld(isl.q, isl.r));
    adjacency.set(isl.id, []);
  });

  // Compute hex adjacency (dist === 1)
  const bridgePairs = [];
  for (let i = 0; i < ISLANDS.length; i++) {
    for (let j = i + 1; j < ISLANDS.length; j++) {
      const a = ISLANDS[i];
      const b = ISLANDS[j];
      const dq = a.q - b.q;
      const dr = a.r - b.r;
      const dist = (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
      if (dist === 1) {
        adjacency.get(a.id).push(b.id);
        adjacency.get(b.id).push(a.id);
        bridgePairs.push([a.id, b.id]);
      }
    }
  }

  // Shared PBR & Night-Emissive Materials (following puma-island-skill contract)
  const matCache = new Map();
  function stdMat(color, opts = {}) {
    const key = `${color}_${opts.roughness ?? 0.65}_${opts.metalness ?? 0.05}_${opts.transparent ?? false}_${opts.opacity ?? 1}`;
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.65,
      metalness: opts.metalness ?? 0.05,
      flatShading: opts.flatShading ?? true,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1
    });
    matCache.set(key, m);
    return m;
  }

  const matWinWarm = new THREE.MeshStandardMaterial({
    color: '#ffe2a8',
    emissive: new THREE.Color('#ffbe55'),
    emissiveIntensity: 0,
    roughness: 0.25
  });
  const matWinCool = new THREE.MeshStandardMaterial({
    color: '#c9edff',
    emissive: new THREE.Color('#58c7ff'),
    emissiveIntensity: 0,
    roughness: 0.22
  });
  const matLampGlow = new THREE.MeshStandardMaterial({
    color: '#fff2be',
    emissive: new THREE.Color('#ffd369'),
    emissiveIntensity: 0,
    roughness: 0.2
  });
  const matGlass = new THREE.MeshStandardMaterial({
    color: '#a8e1ee',
    transparent: true,
    opacity: 0.72,
    roughness: 0.12,
    metalness: 0.25
  });

  env.registerEmissive(matWinWarm, 1.9);
  env.registerEmissive(matWinCool, 1.65);
  env.registerEmissive(matLampGlow, 2.3);

  const stoneMat = stdMat('#c8bfb2', { roughness: 0.88 });
  const rimMat = stdMat('#f6efe6', { roughness: 0.72 });
  const woodMat = stdMat('#a9744f', { roughness: 0.82 });
  const metalMat = stdMat('#cbd5e1', { roughness: 0.35, metalness: 0.45 });
  const trunkMat = stdMat('#7a5640', { roughness: 0.9 });
  const leafMatA = stdMat('#69a358', { roughness: 0.8 });
  const leafMatB = stdMat('#82b866', { roughness: 0.8 });

  // Helper to add miniature trees & glowing street lamps around plaza rim
  function addDecor(grp, idx) {
    const spots = [
      [-1.18, -0.78],
      [1.18, -0.72],
      [-1.12, 0.84]
    ];
    spots.forEach(([tx, tz], k) => {
      if ((idx + k) % 2 === 0) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.26, 5), trunkMat);
        trunk.position.set(tx, 0.34, tz);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.48, 6), k % 2 === 0 ? leafMatA : leafMatB);
        crown.position.set(tx, 0.62, tz);
        grp.add(trunk, crown);
      } else {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.46, 5), stdMat('#4a4e57', { metalness: 0.4 }));
        pole.position.set(tx, 0.44, tz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), matLampGlow);
        bulb.position.set(tx, 0.69, tz);
        grp.add(pole, bulb);
      }
    });
  }

  // Helper to attach horizontal glowing window strips on buildings
  function addWindowBands(grp, w, d, startY, count, stepY, x = 0, z = 0, cool = false) {
    const mat = cool ? matWinCool : matWinWarm;
    for (let i = 0; i < count; i++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.085, d + 0.03), mat);
      band.position.set(x, startY + i * stepY, z);
      grp.add(band);
    }
  }

  // Bespoke 3D Landmark Builder for each of the 18 Food Stock Islands
  function buildLandmark(grp, isl) {
    const accent = stdMat(isl.accentColor, { roughness: 0.5 });
    const white = stdMat('#fffaf2', { roughness: 0.55 });
    const cream = stdMat('#f2e6d5', { roughness: 0.6 });
    const dark = stdMat('#3d434d', { roughness: 0.7 });
    const gold = stdMat('#e8b84b', { roughness: 0.42, metalness: 0.2 });

    switch (isl.landmark) {
      case 'port_silo': {
        // 3 Grain Silos + Port Gantry Crane + Cargo Containers
        [-0.55, -0.05, 0.45].forEach((sx, k) => {
          const h = 1.15 + (k === 1 ? 0.25 : 0);
          const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, h, 14), k === 1 ? gold : cream);
          silo.position.set(sx, 0.22 + h / 2, -0.22);
          const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 14), accent);
          cap.position.set(sx, 0.22 + h + 0.11, -0.22);
          grp.add(silo, cap);
        });
        const cont1 = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.26, 0.28, 1, 0.02), stdMat('#db6a41'));
        cont1.position.set(-0.32, 0.35, 0.52);
        const cont2 = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.26, 0.28, 1, 0.02), stdMat('#3a9ea5'));
        cont2.position.set(0.32, 0.35, 0.52);
        const craneMast = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.12), stdMat('#c95036'));
        craneMast.position.set(0.75, 0.88, 0.35);
        const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.09), stdMat('#c95036'));
        craneBoom.position.set(0.45, 1.50, 0.35);
        grp.add(cont1, cont2, craneMast, craneBoom);
        break;
      }

      case 'oil_refinery': {
        // Silver Oil Tanks + Golden Salad Oil Tower + Pipes
        [[-0.55, -0.35], [0.05, -0.45], [-0.55, 0.32]].forEach(([tx, tz]) => {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.78, 16), metalMat);
          tank.position.set(tx, 0.61, tz);
          const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), accent);
          lid.position.set(tx, 1.01, tz);
          grp.add(tank, lid);
        });
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.48, 14), gold);
        tower.position.set(0.52, 0.96, 0.08);
        const crown = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), matWinWarm);
        crown.position.set(0.52, 1.76, 0.08);
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 8), dark);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 0.82, 0.08);
        grp.add(tower, crown, pipe);
        break;
      }

      case 'flour_mill': {
        // Classic Windmill Flour Mill with Rotating Sails!
        const mill = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.56, 1.55, 8), cream);
        mill.position.set(-0.1, 0.99, -0.1);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.45, 8), accent);
        roof.position.set(-0.1, 1.98, -0.1);
        const annex = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.62, 0.65, 2, 0.04), white);
        annex.position.set(0.58, 0.53, 0.25);
        addWindowBands(grp, 0.75, 0.65, 0.52, 1, 0.2, 0.58, 0.25, false);

        const rotor = new THREE.Group();
        rotor.position.set(-0.1, 1.55, 0.34);
        for (let b = 0; b < 4; b++) {
          const pivot = new THREE.Group();
          pivot.rotation.z = (b * Math.PI) / 2;
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.03), woodMat);
          arm.position.y = 0.36;
          const sail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.015), white);
          sail.position.set(0.08, 0.42, 0.02);
          arm.userData.noShadow = true;
          sail.userData.noShadow = true;
          pivot.add(arm, sail);
          rotor.add(pivot);
        }
        const hub = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), accent);
        hub.userData.noShadow = true;
        rotor.add(hub);
        rotatingProps.push({ obj: rotor, axis: 'z', speed: -1.1 });
        grp.add(mill, roof, annex, rotor);
        break;
      }

      case 'farm_barn': {
        // Red Gable Barn + Greenhouse + Grain Hopper
        const barn = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.72, 0.85, 2, 0.04), stdMat('#c85a3a'));
        barn.position.set(-0.22, 0.58, 0.02);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.48, 4), dark);
        roof.rotation.y = Math.PI / 4;
        roof.position.set(-0.22, 1.18, 0.02);
        const greenhouse = new THREE.Mesh(new RoundedBoxGeometry(0.65, 0.45, 0.72, 2, 0.05), matGlass);
        greenhouse.position.set(0.64, 0.44, 0.2);
        const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.15, 12), cream);
        hopper.position.set(0.55, 0.79, -0.45);
        grp.add(barn, roof, greenhouse, hopper);
        break;
      }

      case 'agri_complex': {
        // Great Wall Modern Processing Complex + Twin Feed Silos
        const hall = new THREE.Mesh(new RoundedBoxGeometry(1.32, 0.76, 0.92, 2, 0.05), white);
        hall.position.set(0.05, 0.60, 0.14);
        const roofStripe = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.14, 0.96, 1, 0.02), accent);
        roofStripe.position.set(0.05, 1.02, 0.14);
        addWindowBands(grp, 1.32, 0.92, 0.62, 1, 0.2, 0.05, 0.14, false);
        [-0.58, -0.12].forEach((sx) => {
          const s = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 1.38, 12), gold);
          s.position.set(sx, 0.91, -0.52);
          const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.22, 12), accent);
          c.position.set(sx, 1.71, -0.52);
          grp.add(s, c);
        });
        grp.add(hall, roofStripe);
        break;
      }

      case 'cold_plant': {
        // Charoen Pokphand Automated Cold-Chain Plant
        const main = new THREE.Mesh(new RoundedBoxGeometry(1.38, 0.86, 0.98, 2, 0.05), white);
        main.position.set(0, 0.65, 0);
        const roofBand = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 1.02), accent);
        roofBand.position.set(0, 1.12, 0);
        addWindowBands(grp, 1.38, 0.98, 0.56, 2, 0.24, 0, 0, true);
        const hvac1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), stdMat('#4888b8'));
        hvac1.position.set(-0.34, 1.28, -0.1);
        const hvac2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), stdMat('#4888b8'));
        hvac2.position.set(0.32, 1.28, 0.1);
        grp.add(main, roofBand, hvac1, hvac2);
        break;
      }

      case 'bakery_castle': {
        // Namchow Golden Bakery HQ + Giant Ice Cream Cone Landmark
        const hq = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.96, 0.88, 2, 0.05), cream);
        hq.position.set(-0.15, 0.70, -0.06);
        addWindowBands(grp, 1.18, 0.88, 0.56, 2, 0.26, -0.15, -0.06, false);
        const topRoof = new THREE.Mesh(new RoundedBoxGeometry(1.22, 0.14, 0.92, 1, 0.03), accent);
        topRoof.position.set(-0.15, 1.22, -0.06);
        // Cute Ice-Cream Sculpture (杜老爺)
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 12), gold);
        cone.rotation.x = Math.PI;
        cone.position.set(0.68, 0.52, 0.38);
        const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), stdMat('#fff3d6'));
        scoop.position.set(0.68, 0.86, 0.38);
        const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), stdMat('#e05336'));
        cherry.position.set(0.68, 1.12, 0.38);
        grp.add(hq, topRoof, cone, scoop, cherry);
        break;
      }

      case 'bottling_tower': {
        // Hon Chuan PET Bottle Skyscraper + In-House Plant
        const basePlant = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.62, 0.95, 2, 0.04), white);
        basePlant.position.set(0, 0.53, 0.12);
        addWindowBands(grp, 1.26, 0.95, 0.54, 1, 0.2, 0, 0.12, true);
        // Giant Translucent PET Bottle Tower
        const bottleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.15, 16), matGlass);
        bottleBody.position.set(0, 1.42, -0.08);
        const bottleLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.36, 16), accent);
        bottleLabel.position.set(0, 1.38, -0.08);
        const bottleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.26, 0.28, 14), matGlass);
        bottleNeck.position.set(0, 2.12, -0.08);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 14), stdMat('#db6a41'));
        cap.position.set(0, 2.30, -0.08);
        grp.add(basePlant, bottleBody, bottleLabel, bottleNeck, cap);
        break;
      }

      case 'bakery_hub': {
        // Tehmag Bakery Academy & Cold Storage
        const bldg = new THREE.Mesh(new RoundedBoxGeometry(1.22, 1.05, 0.86, 2, 0.05), cream);
        bldg.position.set(0, 0.74, -0.05);
        addWindowBands(grp, 1.22, 0.86, 0.56, 2, 0.28, 0, -0.05, false);
        const awning = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.34), accent);
        awning.position.set(0, 0.58, 0.48);
        awning.rotation.x = 0.25;
        const crown = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.22, 0.56, 2, 0.03), accent);
        crown.position.set(0, 1.36, -0.05);
        grp.add(bldg, awning, crown);
        break;
      }

      case 'juice_plant': {
        // Sunjuice Colorful Fruit Tanks + Blending Hall
        const hall = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.68, 0.82, 2, 0.04), white);
        hall.position.set(-0.22, 0.56, 0.1);
        addWindowBands(grp, 1.05, 0.82, 0.56, 1, 0.2, -0.22, 0.1, false);
        const colors = ['#f59e0b', '#84cc16', '#f43f5e'];
        colors.forEach((col, k) => {
          const t = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.92 + k * 0.12, 14), stdMat(col));
          t.position.set(0.58, 0.68 + k * 0.06, -0.45 + k * 0.46);
          grp.add(t);
        });
        grp.add(hall);
        break;
      }

      case 'uni_hq': {
        // Uni-President Iconic 3-Step Flagship Towers
        const podium = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.55, 1.15, 2, 0.05), cream);
        podium.position.set(0, 0.49, 0);
        const tLeft = new THREE.Mesh(new RoundedBoxGeometry(0.52, 1.45, 0.58, 2, 0.04), stdMat('#e87c3e'));
        tLeft.position.set(-0.42, 1.45, -0.1);
        const tMid = new THREE.Mesh(new RoundedBoxGeometry(0.58, 1.95, 0.64, 2, 0.04), accent);
        tMid.position.set(0.08, 1.70, -0.08);
        const tRight = new THREE.Mesh(new RoundedBoxGeometry(0.46, 1.18, 0.54, 2, 0.04), gold);
        tRight.position.set(0.54, 1.32, 0.08);
        addWindowBands(grp, 0.58, 0.64, 1.05, 4, 0.30, 0.08, -0.08, false);
        addWindowBands(grp, 0.52, 0.58, 1.05, 3, 0.28, -0.42, -0.1, false);
        grp.add(podium, tLeft, tMid, tRight);
        break;
      }

      case 'snack_factory': {
        // Lian Hwa Foods Twin-Wing Fresh Food & Snack Plant
        const wingA = new THREE.Mesh(new RoundedBoxGeometry(1.36, 0.84, 0.62, 2, 0.04), white);
        wingA.position.set(0, 0.64, -0.26);
        const wingB = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.62, 0.55, 2, 0.04), cream);
        wingB.position.set(0.2, 0.53, 0.38);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.14, 0.66), accent);
        stripe.position.set(0, 1.10, -0.26);
        const stripe2 = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.09, 0.66), stdMat('#4c945c'));
        stripe2.position.set(0, 0.96, -0.26);
        addWindowBands(grp, 1.36, 0.62, 0.58, 1, 0.2, 0, -0.26, false);
        grp.add(wingA, wingB, stripe, stripe2);
        break;
      }

      case 'oat_tower': {
        // Standard Foods Golden Oat Cylinder + Wellness Conservatory
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 1.48, 16), gold);
        cyl.position.set(-0.24, 0.96, -0.12);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 16), stdMat('#db6a41'));
        cap.position.set(-0.24, 1.74, -0.12);
        const lab = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.72, 0.78, 2, 0.05), white);
        lab.position.set(0.45, 0.58, 0.18);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), matGlass);
        dome.position.set(0.45, 0.94, 0.18);
        addWindowBands(grp, 0.84, 0.78, 0.56, 1, 0.2, 0.45, 0.18, false);
        grp.add(cyl, cap, lab, dome);
        break;
      }

      case 'soda_bottle': {
        // HeySong Classic Green Soda Bottle Landmark + Pavilion
        const pav = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.62, 0.88, 2, 0.04), cream);
        pav.position.set(0, 0.53, 0.08);
        const bottleMat = stdMat('#2f854e', { roughness: 0.22, metalness: 0.1 });
        const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 1.05, 16), bottleMat);
        b1.position.set(0, 1.35, 0);
        const label = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.34, 16), gold);
        label.position.set(0, 1.32, 0);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.25, 0.42, 16), bottleMat);
        neck.position.set(0, 2.06, 0);
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 14), stdMat('#db6a41'));
        crown.position.set(0, 2.30, 0);
        grp.add(pav, b1, label, neck, crown);
        break;
      }

      case 'milk_carton': {
        // Wei Chuan Iconic Red & White Milk Carton Building
        const box = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.25, 0.95, 2, 0.04), white);
        box.position.set(-0.1, 0.84, 0);
        const redBand = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.34, 0.98), accent);
        redBand.position.set(-0.1, 0.88, 0);
        const gable = new THREE.Mesh(new THREE.ConeGeometry(0.67, 0.48, 4), white);
        gable.rotation.y = Math.PI / 4;
        gable.position.set(-0.1, 1.68, 0);
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.14, 0.10), accent);
        ridge.position.set(-0.1, 1.94, 0);
        const coldTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.82, 14), metalMat);
        coldTank.position.set(0.68, 0.63, 0.18);
        grp.add(box, redBand, gable, ridge, coldTank);
        break;
      }

      case 'biotech_dome': {
        // High-Margin Biotech Food Geodesic Lab Dome + Glowing Capsule
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.42, 16), white);
        ring.position.set(0, 0.43, 0);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), matGlass);
        dome.position.set(0, 0.62, 0);
        const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.48, 8, 12), matWinWarm);
        capsule.position.set(0, 1.55, 0);
        capsule.rotation.z = 0.25;
        capsule.userData.noShadow = true;
        rotatingProps.push({ obj: capsule, axis: 'y', speed: 1.2 });
        grp.add(ring, dome, capsule);
        break;
      }

      case 'seven_eleven': {
        // Iconic 7-ELEVEN Flagship Store (Orange / Green / Red Stripes!)
        const store = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.92, 1.02, 2, 0.05), white);
        store.position.set(0, 0.68, 0);
        addWindowBands(grp, 1.42, 1.02, 0.52, 1, 0.2, 0, 0, false);
        const sOrange = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.10, 1.08), stdMat('#f97316'));
        sOrange.position.set(0, 1.20, 0);
        const sGreen = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.10, 1.08), stdMat('#16a34a'));
        sGreen.position.set(0, 1.08, 0);
        const sRed = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.08), stdMat('#dc2626'));
        sRed.position.set(0, 0.97, 0);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.72, 0.16), white);
        pylon.position.set(0.86, 1.08, 0.45);
        const sign = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.34, 0.18, 1, 0.03), matWinWarm);
        sign.position.set(0.86, 1.88, 0.45);
        grp.add(store, sOrange, sGreen, sRed, pylon, sign);
        break;
      }

      case 'travel_station': {
        // 雄獅旅遊：觀光旅運總部 ＋ 鳴日號黑橘雙色觀光列車 ＋ 旋轉地球儀
        const station = new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.88, 0.72, 2, 0.05), cream);
        station.position.set(0, 0.66, -0.22);
        addWindowBands(grp, 1.24, 0.72, 0.56, 2, 0.24, 0, -0.22, false);
        const roof = new THREE.Mesh(new RoundedBoxGeometry(1.30, 0.12, 0.78, 1, 0.02), accent);
        roof.position.set(0, 1.14, -0.22);
        // 鳴日號觀光列車車廂 (黑橘配色)
        const trainBody = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.28, 0.30, 1, 0.04), dark);
        trainBody.position.set(0, 0.38, 0.52);
        const trainStripe = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.08, 0.31), stdMat('#f97316'));
        trainStripe.position.set(0, 0.34, 0.52);
        const trainWin = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.09, 0.315), matWinWarm);
        trainWin.position.set(0, 0.44, 0.52);
        // 屋頂旋轉地球儀
        const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), stdMat('#38bdf8', { roughness: 0.35 }));
        globe.position.set(0, 1.48, -0.22);
        globe.userData.noShadow = true;
        rotatingProps.push({ obj: globe, axis: 'y', speed: 0.9 });
        grp.add(station, roof, trainBody, trainStripe, trainWin, globe);
        break;
      }

      case 'luxury_hotel': {
        // 晶華國際酒店：典雅雙塔五星飯店 ＋ 頂樓藍色無邊際泳池 ＋ 暖光大廳
        const lobby = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.52, 1.08, 2, 0.05), cream);
        lobby.position.set(0, 0.48, 0);
        const towerA = new THREE.Mesh(new RoundedBoxGeometry(0.68, 1.65, 0.72, 2, 0.04), white);
        towerA.position.set(-0.34, 1.32, -0.10);
        const towerB = new THREE.Mesh(new RoundedBoxGeometry(0.58, 1.28, 0.68, 2, 0.04), cream);
        towerB.position.set(0.38, 1.14, 0.04);
        addWindowBands(grp, 0.68, 0.72, 0.88, 4, 0.28, -0.34, -0.10, false);
        addWindowBands(grp, 0.58, 0.68, 0.88, 3, 0.26, 0.38, 0.04, false);
        const crown = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.12, 0.76, 1, 0.02), accent);
        crown.position.set(-0.34, 2.18, -0.10);
        // 頂樓無邊際泳池
        const pool = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.52), matWinCool);
        pool.position.set(0.38, 1.80, 0.04);
        grp.add(lobby, towerA, towerB, crown, pool);
        break;
      }

      case 'resort_villa': {
        // 雲品／寒舍飯店群：湖景溫泉度假別墅 ＋ 原木涼亭 ＋ 暖光溫泉水池
        const villa = new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.88, 0.76, 2, 0.05), cream);
        villa.position.set(-0.08, 0.66, -0.22);
        addWindowBands(grp, 1.26, 0.76, 0.56, 2, 0.24, -0.08, -0.22, false);
        const vRoof = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.44, 4), accent);
        vRoof.rotation.y = Math.PI / 4;
        vRoof.position.set(-0.08, 1.32, -0.22);
        // 戶外發光溫泉水池與原木涼亭
        const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.14, 14), stoneMat);
        poolRim.position.set(0.18, 0.28, 0.54);
        const poolWater = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.15, 14), matWinCool);
        poolWater.position.set(0.18, 0.29, 0.54);
        const gazeboRoof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.24, 6), woodMat);
        gazeboRoof.position.set(-0.62, 0.76, 0.48);
        const gazeboPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.46, 6), woodMat);
        gazeboPole.position.set(-0.62, 0.45, 0.48);
        grp.add(villa, vRoof, poolRim, poolWater, gazeboRoof, gazeboPole);
        break;
      }

      case 'airport_tower': {
        // 航空雙雄與台灣虎航：航站管制塔台 ＋ 迷你跑道 ＋ 精緻低多邊形客機
        const runway = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.04, 0.48), dark);
        runway.position.set(0, 0.24, 0.42);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.045, 0.05), white);
        stripe.position.set(0, 0.245, 0.42);
        // 航站塔台
        const terminal = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.56, 0.62, 2, 0.04), white);
        terminal.position.set(-0.34, 0.50, -0.34);
        const towerStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 1.32, 10), white);
        towerStem.position.set(0.54, 0.88, -0.36);
        const towerCab = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.34, 10), matWinCool);
        towerCab.position.set(0.54, 1.66, -0.36);
        const towerRoof = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), accent);
        towerRoof.position.set(0.54, 1.86, -0.36);
        // 可愛低多邊形客機
        const plane = new THREE.Group();
        plane.position.set(-0.08, 0.44, 0.42);
        const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.68, 6, 12), white);
        fuselage.rotation.z = Math.PI / 2;
        const wings = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.92), accent);
        wings.position.set(0.02, -0.02, 0);
        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.04), stdMat('#16a34a'));
        tailFin.position.set(-0.36, 0.12, 0);
        plane.add(fuselage, wings, tailFin);
        grp.add(runway, stripe, terminal, towerStem, towerCab, towerRoof, plane);
        break;
      }

      case 'cruise_pier': {
        // 山富／五福／鳳凰旅行社：豪華多層郵輪靠泊碼頭 ＋ 旅運鐘樓
        const pier = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.16, 0.54, 1, 0.02), woodMat);
        pier.position.set(0, 0.28, -0.42);
        const clockTower = new THREE.Mesh(new RoundedBoxGeometry(0.46, 1.28, 0.46, 2, 0.04), cream);
        clockTower.position.set(-0.48, 0.94, -0.44);
        const clockTop = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.36, 4), accent);
        clockTop.rotation.y = Math.PI / 4;
        clockTop.position.set(-0.48, 1.76, -0.44);
        const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), matWinWarm);
        clockFace.rotation.x = Math.PI / 2;
        clockFace.position.set(-0.48, 1.32, -0.20);
        // 豪華白色多層國際郵輪
        const hull = new THREE.Mesh(new RoundedBoxGeometry(1.46, 0.28, 0.48, 2, 0.08), white);
        hull.position.set(0.10, 0.42, 0.36);
        const stripeBlue = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.07, 0.50), stdMat('#0284c7'));
        stripeBlue.position.set(0.10, 0.35, 0.36);
        const deck1 = new THREE.Mesh(new RoundedBoxGeometry(1.08, 0.24, 0.38, 1, 0.04), white);
        deck1.position.set(0.04, 0.66, 0.36);
        const deck2 = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.18, 0.30, 1, 0.03), matWinWarm);
        deck2.position.set(-0.04, 0.86, 0.36);
        const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.28, 10), stdMat('#f59e0b'));
        funnel.position.set(-0.14, 1.06, 0.36);
        grp.add(pier, clockTower, clockTop, clockFace, hull, stripeBlue, deck1, deck2, funnel);
        break;
      }

      case 'ferris_park': {
        // 主題樂園與觀光伴手禮：會旋轉的 3D 彩色摩天輪 (FerrisWheel + Counter-Rotating Pods) ＋ 童話尖頂城堡
        const castle = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.72, 0.68, 2, 0.04), cream);
        castle.position.set(-0.56, 0.58, 0.18);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 8), accent);
        spire.position.set(-0.56, 1.22, 0.18);
        addWindowBands(grp, 0.76, 0.68, 0.56, 1, 0.2, -0.56, 0.18, false);

        // 摩天輪支架
        const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.25, 6), white);
        legL.position.set(0.36, 0.80, -0.26);
        legL.rotation.z = -0.18;
        const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.25, 6), white);
        legR.position.set(0.58, 0.80, -0.26);
        legR.rotation.z = 0.18;

        // 旋轉摩天輪本體 (noShadow = true 避免靜態陰影殘影)
        const wheel = new THREE.Group();
        wheel.name = 'FerrisWheel';
        wheel.position.set(0.47, 1.38, -0.14);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.038, 8, 28), white);
        rim.userData.noShadow = true;
        wheel.add(rim);

        const podColors = ['#f43f5e', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6'];
        for (let k = 0; k < 8; k++) {
          const ang = (k * Math.PI * 2) / 8;
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.024, 1.50, 0.02), metalMat);
          spoke.rotation.z = ang;
          spoke.userData.noShadow = true;
          wheel.add(spoke);

          const pod = new THREE.Group();
          pod.name = `FerrisPod_${k}`;
          pod.position.set(Math.cos(ang) * 0.76, Math.sin(ang) * 0.76, 0);
          const cab = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.18, 0.18, 1, 0.04), stdMat(podColors[k]));
          cab.position.y = -0.06;
          cab.userData.noShadow = true;
          pod.add(cab);
          wheel.add(pod);
          ferrisPods.push(pod);
        }
        ferrisWheels.push(wheel);
        grp.add(castle, spire, legL, legR, wheel);
        break;
      }

      default: {
        // Retail & Dining Plaza (PX Mart / Wowprime / Rooftop Dining)
        const plaza = new THREE.Mesh(new RoundedBoxGeometry(1.36, 1.02, 0.98, 2, 0.05), cream);
        plaza.position.set(0, 0.73, 0);
        addWindowBands(grp, 1.36, 0.98, 0.54, 2, 0.30, 0, 0, false);
        const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.12, 1.02), accent);
        roofTrim.position.set(0, 1.28, 0);
        // Cute Rooftop Dining Umbrellas
        [-0.36, 0.36].forEach((ux, k) => {
          const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6), dark);
          stick.position.set(ux, 1.48, 0);
          const umb = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 8), k === 0 ? stdMat('#db6a41') : stdMat('#fcea8b'));
          umb.position.set(ux, 1.66, 0);
          grp.add(stick, umb);
        });
        grp.add(plaza, roofTrim);
        break;
      }
    }
  }

  // Build all 18 Hexagonal Floating Islands
  const islandHeights = new Map();
  const hexGeo = new THREE.CylinderGeometry(HEX_R, HEX_R * 1.04, 0.36, 6);
  const skirtGeo = new THREE.CylinderGeometry(HEX_R * 0.98, HEX_R * 0.74, 0.42, 6);
  const trimGeo = new THREE.CylinderGeometry(HEX_R * 1.015, HEX_R * 1.015, 0.06, 6);

  ISLANDS.forEach((isl, idx) => {
    const center = islandCenters.get(isl.id);
    const grp = new THREE.Group();
    grp.name = `Island_${isl.id}`;
    grp.position.set(center.x, 0, center.z);

    // Pointy-top hex deck (CylinderGeometry with 6 radial segments aligns pointy-top by default at rotation.y = 0)
    const deck = new THREE.Mesh(hexGeo, stdMat(isl.deckColor, { roughness: 0.82 }));
    deck.position.y = 0.04;
    const skirt = new THREE.Mesh(skirtGeo, stoneMat);
    skirt.position.y = -0.34;
    const trim = new THREE.Mesh(trimGeo, stdMat(isl.accentColor, { roughness: 0.55 }));
    trim.position.y = 0.21;

    grp.add(deck, skirt, trim);
    buildLandmark(grp, isl);
    addDecor(grp, idx);

    grp.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.userData.islandId = isl.id;
      islandMeshes.push(obj);
      obj.castShadow = !obj.userData.noShadow;
      obj.receiveShadow = true;
    });

    scene.add(grp);
    grp.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(grp);
    islandHeights.set(isl.id, box.max.y);
  });

  // Build Arched Timber/Stone Canal Bridges between every adjacent island pair
  bridgePairs.forEach(([idA, idB]) => {
    const pA = islandCenters.get(idA);
    const pB = islandCenters.get(idB);
    const mid = pA.clone().add(pB).multiplyScalar(0.5);
    const dir = pB.clone().sub(pA);
    const angle = Math.atan2(dir.x, dir.z);

    const bridge = new THREE.Group();
    bridge.position.set(mid.x, 0.21, mid.z);
    bridge.rotation.y = angle;

    const plank = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.08, 0.88, 1, 0.02), woodMat);
    plank.receiveShadow = true;
    plank.castShadow = true;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.88), rimMat);
    railL.position.set(-0.24, 0.08, 0);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.88), rimMat);
    railR.position.set(0.24, 0.08, 0);

    bridge.add(plank, railL, railR);
    scene.add(bridge);
  });

  // Elevated Cold-Chain Food & Tourism Viaduct north of all 24 islands
  const viaductCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-13.5, -0.25, -6.5),
    new THREE.Vector3(-9.5, 1.85, -7.7),
    new THREE.Vector3(-2.5, 2.25, -7.95),
    new THREE.Vector3(5.0, 2.25, -7.95),
    new THREE.Vector3(12.2, 1.95, -7.5),
    new THREE.Vector3(16.8, -0.25, -6.2)
  ]);

  const viaductSamples = 72;
  const roadMat = new THREE.MeshStandardMaterial({ color: '#494d54', roughness: 0.82 });
  const guardMat = new THREE.MeshStandardMaterial({ color: '#e6dfd5', roughness: 0.7 });
  const dashMat = new THREE.MeshBasicMaterial({ color: '#fcea8b' });
  const pierMat = new THREE.MeshStandardMaterial({ color: '#cfc4b6', roughness: 0.85 });

  const deckGeos = [];
  const curbGeos = [];
  const dashGeos = [];
  const pierGeos = [];

  const pts = viaductCurve.getPoints(viaductSamples);
  const segMatrix = new THREE.Matrix4();
  const segQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const segLen = p0.distanceTo(p1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);

    const mLook = new THREE.Matrix4().lookAt(p0, p1, upVec);
    segQuat.setFromRotationMatrix(mLook);

    const deck = new THREE.BoxGeometry(0.92, 0.14, segLen + 0.06);
    segMatrix.compose(mid, segQuat, new THREE.Vector3(1, 1, 1));
    deck.applyMatrix4(segMatrix);
    deckGeos.push(deck);

    for (const side of [-0.44, 0.44]) {
      const curb = new THREE.BoxGeometry(0.08, 0.20, segLen + 0.06);
      const offset = new THREE.Vector3(side, 0.08, 0).applyQuaternion(segQuat);
      segMatrix.compose(mid.clone().add(offset), segQuat, new THREE.Vector3(1, 1, 1));
      curb.applyMatrix4(segMatrix);
      curbGeos.push(curb);
    }

    if (i % 2 === 0) {
      const dash = new THREE.BoxGeometry(0.05, 0.01, segLen * 0.55);
      const offset = new THREE.Vector3(0, 0.075, 0).applyQuaternion(segQuat);
      segMatrix.compose(mid.clone().add(offset), segQuat, new THREE.Vector3(1, 1, 1));
      dash.applyMatrix4(segMatrix);
      dashGeos.push(dash);
    }

    if (i % 10 === 7 && mid.y > 0.65) {
      const pierH = mid.y + 0.26;
      const pier = new THREE.CylinderGeometry(0.14, 0.18, pierH, 8);
      pier.translate(mid.x, mid.y - pierH * 0.5, mid.z);
      pierGeos.push(pier);
    }
  }

  const mergedDeck = new THREE.Mesh(mergeGeometries(deckGeos), roadMat);
  mergedDeck.castShadow = true;
  mergedDeck.receiveShadow = true;
  const mergedCurbs = new THREE.Mesh(mergeGeometries(curbGeos), guardMat);
  mergedCurbs.castShadow = true;
  mergedCurbs.receiveShadow = true;
  const mergedDashes = new THREE.Mesh(mergeGeometries(dashGeos), dashMat);
  scene.add(mergedDeck, mergedCurbs, mergedDashes);

  if (pierGeos.length > 0) {
    const mergedPiers = new THREE.Mesh(mergeGeometries(pierGeos), pierMat);
    mergedPiers.castShadow = true;
    mergedPiers.receiveShadow = true;
    scene.add(mergedPiers);
  }
  deckGeos.forEach((g) => g.dispose());
  curbGeos.forEach((g) => g.dispose());
  dashGeos.forEach((g) => g.dispose());
  pierGeos.forEach((g) => g.dispose());

  // Animated Cold-Chain Refrigerated Trucks & Delivery Vans (castShadow=false)
  const truckColors = ['#fffaf2', '#fcea8b', '#db6a41', '#3a9ea5', '#4c945c'];
  const boxTruckGeo = new RoundedBoxGeometry(0.22, 0.18, 0.50, 1, 0.02);
  const cabGeo = new RoundedBoxGeometry(0.20, 0.12, 0.16, 1, 0.02);
  const cabMat = new THREE.MeshStandardMaterial({ color: '#e05336', roughness: 0.4 });

  for (let i = 0; i < 12; i++) {
    const truck = new THREE.Group();
    const cargo = new THREE.Mesh(
      boxTruckGeo,
      new THREE.MeshStandardMaterial({ color: truckColors[i % truckColors.length], roughness: 0.42 })
    );
    cargo.position.set(0, 0.12, -0.06);
    const cab = new THREE.Mesh(cabGeo, i % 2 === 0 ? cabMat : stdMat('#2d8f8b'));
    cab.position.set(0, 0.09, 0.24);
    truck.add(cargo, cab);
    scene.add(truck);

    viaductCars.push({
      mesh: truck,
      t: (i / 12) % 1,
      dir: i % 2 === 0 ? 1 : -1,
      laneOffset: i % 2 === 0 ? 0.2 : -0.2,
      speed: 0.038 + (i % 3) * 0.007
    });
  }

  if (renderer) renderer.shadowMap.needsUpdate = true;
  if (onLoaded) {
    requestAnimationFrame(() => onLoaded(islandHeights));
  }

  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _look = new THREE.Vector3();

  function update(dt) {
    for (const wheel of ferrisWheels) {
      wheel.rotation.z += dt * 0.36;
      for (const pod of ferrisPods) {
        pod.rotation.z = -wheel.rotation.z;
      }
    }
    for (const rp of rotatingProps) {
      rp.obj.rotation[rp.axis] += dt * rp.speed;
    }
    for (const c of viaductCars) {
      c.t = (c.t + dt * c.speed * c.dir + 1) % 1;
      viaductCurve.getPointAt(c.t, _pos);
      viaductCurve.getTangentAt(c.t, _tan);
      _right.set(-_tan.z, 0, _tan.x).normalize();

      c.mesh.position.copy(_pos).addScaledVector(_right, c.laneOffset);
      c.mesh.position.y += 0.075;

      _look.copy(_tan);
      if (c.dir < 0) _look.negate();
      c.mesh.lookAt(
        _pos.x + _right.x * c.laneOffset + _look.x,
        c.mesh.position.y + _look.y,
        _pos.z + _right.z * c.laneOffset + _look.z
      );

      const edgeScale = c.t < 0.05 ? c.t / 0.05 : c.t > 0.95 ? (1 - c.t) / 0.05 : 1;
      c.mesh.scale.setScalar(Math.max(0.01, edgeScale));
    }
  }

  return {
    islandMeshes,
    islandCenters,
    adjacency,
    update
  };
}
