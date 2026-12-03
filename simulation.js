import * as THREE from 'three';
import { FLOWS, ISLANDS } from './data.js';
import { createCartoonCharacter } from './characters.js';

function findShortestPath(adjacency, startId, endId) {
  const queue = [[startId]];
  const visited = new Set([startId]);
  while (queue.length > 0) {
    const path = queue.shift();
    const last = path[path.length - 1];
    if (last === endId) return path;
    for (const next of adjacency.get(last) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [startId, endId];
}

const COURIER_STYLES = {
  F01: { hatType: 'sunhat', shirtColor: '#d99a2b', hatColor: '#f3d89b', pantsColor: '#4a4340', hairColor: '#3f2e26' },
  F02: { hatType: 'cap', shirtColor: '#db6a41', hatColor: '#fcea8b', pantsColor: '#3a4659', hairColor: '#2d2320' },
  F03: { hatType: 'chef', shirtColor: '#c98836', hatColor: '#fffaf2', pantsColor: '#4a4340', hairColor: '#422f27' },
  F04: { hatType: 'cap', shirtColor: '#cf5e3a', hatColor: '#2b3d54', pantsColor: '#3f4959', hairColor: '#362721' },
  F05: { hatType: 'beret', shirtColor: '#e05336', hatColor: '#fcea8b', pantsColor: '#373b4a', hairColor: '#322520' },
  F06: { hatType: 'chef', shirtColor: '#d97c38', hatColor: '#fffaf2', pantsColor: '#4e423b', hairColor: '#51372c' },
  F07: { hatType: 'chef', shirtColor: '#b96d40', hatColor: '#fffaf2', pantsColor: '#3c3947', hairColor: '#362721' },
  F08: { hatType: 'glasses', shirtColor: '#3a9ea5', hatColor: '#d8e9f5', pantsColor: '#2f4554', hairColor: '#2f2420' },
  F09: { hatType: 'cap', shirtColor: '#3f8c56', hatColor: '#83c26d', pantsColor: '#394657', hairColor: '#2e2420' },
  F10: { hatType: 'baseball', shirtColor: '#e07a38', hatColor: '#fcea8b', pantsColor: '#394252', hairColor: '#423027' },
  F11: { hatType: 'cap', shirtColor: '#e2683b', hatColor: '#fcea8b', pantsColor: '#3a4659', hairColor: '#2d2320' },
  F12: { hatType: 'baseball', shirtColor: '#2d8f8b', hatColor: '#fcea8b', pantsColor: '#2f4554', hairColor: '#3f2e26' },
  F13: { hatType: 'cap', shirtColor: '#c94c4c', hatColor: '#fffaf2', pantsColor: '#373b4a', hairColor: '#362721' },
  F14: { hatType: 'sprout', shirtColor: '#4c945c', hatColor: '#83c26d', pantsColor: '#5c4d3c', hairColor: '#4a352c' },
  F15: { hatType: 'glasses', shirtColor: '#5c8f68', hatColor: '#d8e9f5', pantsColor: '#394252', hairColor: '#2f2420' },
  F16: { hatType: 'chef', shirtColor: '#9b6bc9', hatColor: '#fffaf2', pantsColor: '#373b4a', hairColor: '#322520' },
  F17: { hatType: 'cap', shirtColor: '#4f6fd8', hatColor: '#fcea8b', pantsColor: '#2f4554', hairColor: '#2d2320' },
  F18: { hatType: 'beret', shirtColor: '#8b5cf6', hatColor: '#fcea8b', pantsColor: '#3a4659', hairColor: '#3f2e26' },
  F19: { hatType: 'sunhat', shirtColor: '#7c5cbf', hatColor: '#f3d89b', pantsColor: '#3c3947', hairColor: '#422f27' },
  F20: { hatType: 'beret', shirtColor: '#c95c78', hatColor: '#fffaf2', pantsColor: '#3c3947', hairColor: '#362721' },
  F21: { hatType: 'sunhat', shirtColor: '#d45a7a', hatColor: '#fcea8b', pantsColor: '#4a4340', hairColor: '#51372c' }
};

function buildPromenadeWalkCurve(pathIds, islandCenters) {
  const pts = [];
  for (let i = 0; i < pathIds.length - 1; i++) {
    const posA = islandCenters.get(pathIds[i]);
    const posB = islandCenters.get(pathIds[i + 1]);
    if (!posA || !posB) continue;
    const dir = posB.clone().sub(posA).normalize();
    const mid = posA.clone().add(posB).multiplyScalar(0.5);

    if (i === 0) {
      const startPt = posA.clone().addScaledVector(dir, 1.18);
      startPt.y = 0.24;
      pts.push(startPt);
    } else {
      const prevA = islandCenters.get(pathIds[i - 1]);
      const inDir = posA.clone().sub(prevA).normalize();
      let detourDir = dir.clone().sub(inDir);
      if (detourDir.lengthSq() < 0.08) {
        detourDir.set(-dir.z, 0, dir.x);
      } else {
        detourDir.normalize();
      }
      const detourPt = posA.clone().addScaledVector(detourDir, 1.48);
      detourPt.y = 0.24;
      pts.push(detourPt);
    }

    const entryPt = posA.clone().addScaledVector(dir, 1.62);
    entryPt.y = 0.22;
    const bridgePt = mid.clone();
    bridgePt.y = 0.26;
    const exitPt = posB.clone().addScaledVector(dir, -1.62);
    exitPt.y = 0.22;
    pts.push(entryPt, bridgePt, exitPt);

    if (i === pathIds.length - 2) {
      const endPt = posB.clone().addScaledVector(dir, -1.18);
      endPt.y = 0.24;
      pts.push(endPt);
    }
  }
  return new THREE.CatmullRomCurve3(pts);
}

export function createSimulation(scene, world, onLog) {
  const islandMap = new Map(ISLANDS.map((i) => [i.id, i]));
  const flowGroup = new THREE.Group();
  const courierGroup = new THREE.Group();
  scene.add(flowGroup, courierGroup);

  const flowEntries = [];
  const couriers = [];
  const idleCitizens = [];
  let activeFlowId = null;

  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();

  FLOWS.forEach((flow, idx) => {
    const pathIds = findShortestPath(world.adjacency, flow.from, flow.to);
    const waypoints = pathIds.map((id) => {
      const c = world.islandCenters.get(id).clone();
      c.y = 0.30;
      return c;
    });

    const arcPoints = [];
    for (let i = 0; i < waypoints.length; i++) {
      const pt = waypoints[i].clone();
      pt.y += i > 0 && i < waypoints.length - 1 ? 1.05 : 0.45;
      arcPoints.push(pt);
    }
    if (arcPoints.length === 2) {
      const mid = arcPoints[0].clone().add(arcPoints[1]).multiplyScalar(0.5);
      mid.y += 1.0 + (idx % 3) * 0.2;
      arcPoints.splice(1, 0, mid);
    }

    const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
    const tubeGeo = new THREE.TubeGeometry(arcCurve, 36, 0.044, 8, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: flow.color,
      emissive: new THREE.Color(flow.color),
      emissiveIntensity: 0.26,
      transparent: true,
      opacity: 0.80,
      roughness: 0.4
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    flowGroup.add(tubeMesh);

    const walkCurve = buildPromenadeWalkCurve(pathIds, world.islandCenters);
    flowEntries.push({ flow, tubeMesh, tubeMat, walkCurve, arcCurve });

    spawnCourier(flow, walkCurve, idx * 0.13);
  });

  // Idle smiling food-island staff waving at plaza edges
  const hatList = ['chef', 'sprout', 'sunhat', 'cap', 'beret', 'glasses'];
  ISLANDS.forEach((isl, idx) => {
    const center = world.islandCenters.get(isl.id);
    if (!center) return;
    const char = createCartoonCharacter({
      hatType: hatList[idx % hatList.length],
      shirtColor: isl.accentColor,
      hatColor: '#fcea8b',
      scale: 0.92
    });
    const angle = 0.75 + (idx % 3) * 0.35;
    char.group.position.set(
      center.x + Math.cos(angle) * 1.18,
      0.22,
      center.z + Math.sin(angle) * 1.18
    );
    char.group.rotation.y = -angle + 0.5;
    courierGroup.add(char.group);
    idleCitizens.push({ char, phase: idx * 0.41 });
  });

  function spawnCourier(flow, walkCurve, initialProgress = 0) {
    const style = COURIER_STYLES[flow.id] || {};
    const char = createCartoonCharacter({
      ...style,
      cargoColor: flow.color,
      scale: 1.05
    });
    courierGroup.add(char.group);

    couriers.push({
      flow,
      walkCurve,
      char,
      baseScale: 1.05,
      progress: initialProgress % 1,
      phase: initialProgress,
      speed: 0.115 + (couriers.length % 4) * 0.014
    });
  }

  function emitDispatchLog(flow) {
    if (!onLog) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    onLog({
      time: `${hh}:${mm}:${ss}`,
      flowId: flow.id,
      role: flow.role,
      resource: flow.resource,
      fromName: islandMap.get(flow.from)?.name || flow.from,
      toName: islandMap.get(flow.to)?.name || flow.to
    });
  }

  function highlightFlow(flowId) {
    activeFlowId = flowId;
    for (const entry of flowEntries) {
      const isSelected = flowId === null || entry.flow.id === flowId;
      entry.tubeMat.opacity = isSelected ? 0.95 : 0.14;
      entry.tubeMat.emissiveIntensity = entry.flow.id === flowId ? 0.90 : 0.22;
    }
  }

  function setShowFlows(visible) {
    flowGroup.visible = visible;
  }

  function setShowCouriers(visible) {
    courierGroup.visible = visible;
  }

  emitDispatchLog(FLOWS[0]);
  emitDispatchLog(FLOWS[7]);
  emitDispatchLog(FLOWS[11]);

  function update(dt, elapsed) {
    for (const c of couriers) {
      c.progress += dt * c.speed;
      if (c.progress >= 1) {
        c.progress -= 1;
        emitDispatchLog(c.flow);
      }

      c.walkCurve.getPointAt(c.progress, _pos);
      c.walkCurve.getTangentAt(c.progress, _tan);

      c.char.group.position.copy(_pos);
      c.char.group.rotation.y = Math.atan2(_tan.x, _tan.z);

      const fade = c.progress < 0.06 ? c.progress / 0.06 : c.progress > 0.94 ? (1 - c.progress) / 0.06 : 1;
      c.char.group.scale.setScalar(Math.max(0.01, fade) * c.baseScale);
      c.char.animate(elapsed, c.phase, true);
    }

    for (const citizen of idleCitizens) {
      citizen.char.animate(elapsed, citizen.phase, false);
    }

    if (activeFlowId) {
      for (const entry of flowEntries) {
        if (entry.flow.id === activeFlowId) {
          entry.tubeMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 4) * 0.22;
        }
      }
    }
  }

  return {
    setShowFlows,
    setShowCouriers,
    highlightFlow,
    update
  };
}
