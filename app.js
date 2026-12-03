import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { FLOWS, ISLANDS } from './data.js';
import { createEnvironment } from './environment.js';
import { axialToWorld, createWorld } from './world.js';
import { createSimulation } from './simulation.js';
import { createAudioController } from './audio.js';

const stageEl = document.getElementById('stage');
const canvasEl = document.getElementById('webgl-canvas');
const labelsEl = document.getElementById('labels');
const loadingOverlayEl = document.getElementById('loading-overlay');

const renderer = new THREE.WebGLRenderer({
  canvas: canvasEl,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;

const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.inset = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
labelsEl.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.2, 320);
const OVERVIEW_DIR = new THREE.Vector3(0.02, 0.68, 0.74).normalize();
const OVERVIEW_TARGET = new THREE.Vector3(2.2, 0.2, 2.2);

function getOverviewPos() {
  const dist = Math.min(72, Math.max(34, 43.0 / Math.max(0.55, camera.aspect)));
  return OVERVIEW_TARGET.clone().addScaledVector(OVERVIEW_DIR, dist);
}

const AERIAL_CAM = {
  pos: new THREE.Vector3(2.2, 40.0, 5.2),
  target: new THREE.Vector3(2.2, 0.1, 2.2)
};

const controls = new OrbitControls(camera, canvasEl);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.46;
controls.minDistance = 4.2;
controls.maxDistance = 76;
controls.target.copy(OVERVIEW_TARGET);

function resize() {
  const rect = stageEl.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  labelRenderer.setSize(w, h);
}
window.addEventListener('resize', resize);
resize();
camera.position.copy(getOverviewPos());

// Floating CSS2D Food Stock Pills
const labelObjects = new Map();
ISLANDS.forEach((island) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'island-label';
  const shortTicker = island.ticker.replace('.TW', '');
  btn.innerHTML = `<span class="island-label-num" style="background:${island.accentColor}">${island.num}</span><span>${island.name}</span><span class="island-label-ticker">${shortTicker}</span>`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectIsland(island.id);
  });

  const labelObj = new CSS2DObject(btn);
  const center = axialToWorld(island.q, island.r);
  labelObj.position.set(center.x, 1.9, center.z);
  scene.add(labelObj);
  labelObjects.set(island.id, { btn, obj: labelObj });
});

const env = createEnvironment(scene, renderer);
const world = createWorld(scene, env, renderer, {
  onLoaded(islandHeights) {
    for (const [id, maxY] of islandHeights.entries()) {
      const lbl = labelObjects.get(id);
      if (lbl) {
        lbl.obj.position.y = Math.max(1.65, maxY + 0.38);
      }
    }
    loadingOverlayEl.classList.add('hidden');
  }
});

const logListEl = document.getElementById('log-list');
const logBuffer = [];
let showLabels = true;
let showLog = false;

const sim = createSimulation(scene, world, appendCityLog);
const audio = createAudioController();
let currentNarration = null;
renderer.shadowMap.needsUpdate = true;

let camGoalPos = null;
let camGoalTarget = null;

function flyCameraTo(pos, target) {
  camGoalPos = pos.clone();
  camGoalTarget = target.clone();
}

let activeTab = 'islands';
let activeCategory = 'all';
let selectedIslandId = null;
let selectedFlowId = null;
let isPaused = false;
let isAerial = false;

const searchInput = document.getElementById('search-input');
const sidebarListEl = document.getElementById('sidebar-list');
const countIslandsEl = document.getElementById('count-islands');
const countFlowsEl = document.getElementById('count-flows');
const detailCardEl = document.getElementById('detail-card');
const detailMetricsEl = document.getElementById('detail-metrics');
const detailTransitEl = document.getElementById('detail-transit');
const cityLogEl = document.getElementById('city-log');
const btnAerial = document.getElementById('btn-aerial');
const btnLog = document.getElementById('btn-log');
const btnLabels = document.getElementById('btn-labels');
const btnCouriers = document.getElementById('btn-couriers');
const btnFlows = document.getElementById('btn-flows');
const btnPause = document.getElementById('btn-pause');
const btnBgm = document.getElementById('btn-bgm');
const btnVoice = document.getElementById('btn-voice');
const btnSpeakNow = document.getElementById('btn-speak-now');
const voiceStatusText = document.getElementById('voice-status-text');

function updateVoiceUI(state) {
  if (!btnSpeakNow || !voiceStatusText) return;
  const active = state === 'playing';
  btnSpeakNow.classList.toggle('playing', active);
  if (state === 'playing') {
    btnSpeakNow.textContent = '⏹ 停止語音';
    voiceStatusText.textContent = '正在語音導覽產業定位中…';
  } else if (state === 'error') {
    btnSpeakNow.textContent = '🔊 播放語音導覽';
    voiceStatusText.textContent = '此瀏覽器不支援語音合成';
  } else {
    btnSpeakNow.textContent = '🔊 播放語音導覽';
    voiceStatusText.textContent = audio.isVoiceEnabled()
      ? '自動語音已開啟'
      : '點此立即語音介紹本浮島';
  }
}

function buildIslandNarration(isl) {
  const highlights = isl.items.map((it) => `${it.title}，${it.desc}`).join(' ');
  return `${isl.category}，${isl.name}，代號 ${isl.ticker}。${isl.summary} 核心亮點包含：${highlights}`;
}

function buildFlowNarration(flow, fromIsl, toIsl) {
  return `${flow.id}，${flow.title}。從${fromIsl.name}運送${flow.resource}前往${toIsl.name}。${flow.description}`;
}

controls.addEventListener('start', () => {
  camGoalPos = null;
  camGoalTarget = null;
  if (isAerial) {
    isAerial = false;
    btnAerial.classList.remove('active');
  }
});

const islandMap = new Map(ISLANDS.map((i) => [i.id, i]));
const flowMap = new Map(FLOWS.map((f) => [f.id, f]));

function renderLogList() {
  if (!showLog) return;
  logListEl.innerHTML = logBuffer
    .map(
      (entry) => `
      <li class="log-entry">
        <span class="log-time">${entry.time}</span>
        <span class="log-badge">${entry.flowId}</span>
        <span>${entry.role} 運送「${entry.resource}」：${entry.fromName} → ${entry.toName}</span>
      </li>
    `
    )
    .join('');
}

function appendCityLog(entry) {
  logBuffer.unshift(entry);
  if (logBuffer.length > 25) logBuffer.length = 25;
  if (showLog) renderLogList();
}

function setActiveTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach((b) => {
    const active = b.dataset.tab === activeTab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

function renderSidebar() {
  const q = searchInput.value.trim().toLowerCase();

  const filteredIslands = ISLANDS.filter((isl) => {
    if (activeCategory !== 'all' && isl.category !== activeCategory) return false;
    if (!q) return true;
    return (
      isl.name.toLowerCase().includes(q) ||
      isl.ticker.toLowerCase().includes(q) ||
      isl.subtitle.toLowerCase().includes(q) ||
      isl.district.toLowerCase().includes(q) ||
      isl.category.toLowerCase().includes(q) ||
      isl.summary.toLowerCase().includes(q) ||
      isl.transit.toLowerCase().includes(q) ||
      isl.items.some(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.tag.toLowerCase().includes(q) ||
          it.desc.toLowerCase().includes(q)
      )
    );
  });

  const filteredFlows = FLOWS.filter((f) => {
    if (!q) return true;
    const fromName = islandMap.get(f.from)?.name || '';
    const toName = islandMap.get(f.to)?.name || '';
    return (
      f.id.toLowerCase().includes(q) ||
      f.title.toLowerCase().includes(q) ||
      f.role.toLowerCase().includes(q) ||
      f.resource.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      fromName.toLowerCase().includes(q) ||
      toName.toLowerCase().includes(q)
    );
  });

  countIslandsEl.textContent = String(filteredIslands.length);
  countFlowsEl.textContent = String(filteredFlows.length);
  sidebarListEl.innerHTML = '';

  if (activeTab === 'islands') {
    if (filteredIslands.length === 0) {
      sidebarListEl.innerHTML = '<div class="empty-state">找不到符合的食品股或產品</div>';
      return;
    }

    filteredIslands.forEach((isl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `list-row${selectedIslandId === isl.id ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="row-main">
          <span class="row-num" style="color:${isl.accentColor}">${isl.num}</span>
          <div>
            <div class="row-title">${isl.name}</div>
            <div class="row-sub">${isl.category} · ${isl.ticker}</div>
          </div>
        </div>
        <span class="row-meta">詳情 ↗</span>
      `;
      btn.addEventListener('click', () => selectIsland(isl.id));
      sidebarListEl.appendChild(btn);
    });
  } else {
    if (filteredFlows.length === 0) {
      sidebarListEl.innerHTML = '<div class="empty-state">找不到符合的供應鏈動線</div>';
      return;
    }

    filteredFlows.forEach((f) => {
      const fromName = islandMap.get(f.from)?.name || f.from;
      const toName = islandMap.get(f.to)?.name || f.to;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `list-row${selectedFlowId === f.id ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="row-main">
          <span class="row-num" style="color:${f.color}">${f.id}</span>
          <div>
            <div class="row-title">${f.title}</div>
            <div class="row-sub">${fromName} → ${toName}</div>
          </div>
        </div>
        <span class="row-meta">${f.resource}</span>
      `;
      btn.addEventListener('click', () => selectFlow(f.id));
      sidebarListEl.appendChild(btn);
    });
  }
}

function updateLabelHighlight() {
  for (const [id, entry] of labelObjects.entries()) {
    entry.btn.classList.toggle('active', id === selectedIslandId);
  }
}

function openDetailDrawer() {
  detailCardEl.classList.remove('hidden');
  detailCardEl.inert = false;
}

function closeDetailDrawer() {
  selectedIslandId = null;
  selectedFlowId = null;
  currentNarration = null;
  audio.stopSpeech(updateVoiceUI);
  sim.highlightFlow(null);
  detailCardEl.classList.add('hidden');
  detailCardEl.inert = true;
  updateLabelHighlight();
  renderSidebar();
}

function selectIsland(id) {
  const isl = islandMap.get(id);
  if (!isl) return;
  selectedIslandId = id;
  selectedFlowId = null;
  isAerial = false;
  btnAerial.classList.remove('active');
  sim.highlightFlow(null);
  setActiveTab('islands');

  const center = axialToWorld(isl.q, isl.r);
  flyCameraTo(
    new THREE.Vector3(center.x + 3.4, 4.4, center.z + 4.8),
    new THREE.Vector3(center.x, 0.35, center.z)
  );

  document.getElementById('detail-eyebrow').textContent = `${isl.category} · ${isl.ticker}`;
  document.getElementById('detail-title').textContent = isl.name;
  document.getElementById('detail-subtitle').textContent = `${isl.district} · ${isl.subtitle}`;
  detailMetricsEl.textContent = `📊 ${isl.metrics}`;
  detailMetricsEl.style.display = 'block';
  document.getElementById('detail-summary').textContent = isl.summary;
  detailTransitEl.textContent = `💡 產業眉角：${isl.transit}`;
  detailTransitEl.style.display = 'block';
  document.getElementById('detail-items-label').textContent = '核心產品線與競爭護城河';
  document.getElementById('detail-links-label').textContent = '串聯上下游供應鏈動線';

  const itemsEl = document.getElementById('detail-items');
  itemsEl.innerHTML = isl.items
    .map(
      (it) => `
      <li class="detail-item">
        <div class="detail-item-head">
          <span>${it.title}</span>
          <span class="detail-item-tag">${it.tag}</span>
        </div>
        <div class="detail-item-desc">${it.desc}</div>
      </li>
    `
    )
    .join('');

  const relatedFlows = FLOWS.filter((f) => f.from === id || f.to === id);
  const chipsEl = document.getElementById('detail-chips');
  chipsEl.innerHTML = '';
  if (relatedFlows.length === 0) {
    chipsEl.innerHTML = '<span style="font-size:11.5px; color:var(--muted);">點擊鄰近島嶼探索更多跨鏈關聯</span>';
  } else {
    relatedFlows.forEach((f) => {
      const dirBadge = f.from === id ? '➔ 供貨下游' : '⬅ 來自上游';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'flow-chip';
      chip.innerHTML = `<span class="chip-dot" style="background:${f.color}"></span><span>${f.id} ${f.title} (${dirBadge})</span>`;
      chip.addEventListener('click', () => selectFlow(f.id));
      chipsEl.appendChild(chip);
    });
  }

  openDetailDrawer();
  updateLabelHighlight();
  renderSidebar();

  currentNarration = { id: `island_${isl.id}`, text: buildIslandNarration(isl) };
  if (audio.isVoiceEnabled()) {
    audio.speak(currentNarration.id, currentNarration.text, updateVoiceUI);
  } else {
    updateVoiceUI('idle');
  }
}

function selectFlow(flowId) {
  const flow = flowMap.get(flowId);
  if (!flow) return;
  selectedFlowId = flowId;
  selectedIslandId = null;
  isAerial = false;
  btnAerial.classList.remove('active');
  sim.highlightFlow(flowId);
  setActiveTab('flows');

  const fromIsl = islandMap.get(flow.from);
  const toIsl = islandMap.get(flow.to);
  const pA = axialToWorld(fromIsl.q, fromIsl.r);
  const pB = axialToWorld(toIsl.q, toIsl.r);
  const mid = pA.clone().add(pB).multiplyScalar(0.5);

  flyCameraTo(
    new THREE.Vector3(mid.x + 4.8, 6.8, mid.z + 6.4),
    new THREE.Vector3(mid.x, 0.4, mid.z)
  );

  document.getElementById('detail-eyebrow').textContent = `SUPPLY ROUTE ${flow.id}`;
  document.getElementById('detail-title').textContent = flow.title;
  document.getElementById('detail-subtitle').textContent = `${fromIsl.name} (${fromIsl.ticker}) → ${toIsl.name} (${toIsl.ticker})`;
  detailMetricsEl.style.display = 'none';
  document.getElementById('detail-summary').textContent = flow.description;
  detailTransitEl.style.display = 'none';
  document.getElementById('detail-items-label').textContent = '動線角色與流通原物料／商品';

  document.getElementById('detail-items').innerHTML = `
    <li class="detail-item">
      <div class="detail-item-head">
        <span>執行角色：${flow.role}</span>
        <span class="detail-item-tag">${flow.resource}</span>
      </div>
      <div class="detail-item-desc">由「${fromIsl.name}」經跨海浮島橋樑輸送至「${toIsl.name}」，串起台灣食品上中下游價值鏈。</div>
    </li>
  `;

  document.getElementById('detail-links-label').textContent = '飛往上下游連結浮島';
  const chipsEl = document.getElementById('detail-chips');
  chipsEl.innerHTML = '';
  [fromIsl, toIsl].forEach((isl, idx) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'flow-chip';
    chip.innerHTML = `<span class="chip-dot" style="background:${isl.accentColor}"></span><span>${idx === 0 ? '上游：' : '下游：'}${isl.name}</span>`;
    chip.addEventListener('click', () => selectIsland(isl.id));
    chipsEl.appendChild(chip);
  });

  openDetailDrawer();
  updateLabelHighlight();
  renderSidebar();

  currentNarration = { id: `flow_${flow.id}`, text: buildFlowNarration(flow, fromIsl, toIsl) };
  if (audio.isVoiceEnabled()) {
    audio.speak(currentNarration.id, currentNarration.text, updateVoiceUI);
  } else {
    updateVoiceUI('idle');
  }
}

function resetOverview() {
  isAerial = false;
  btnAerial.classList.remove('active');
  closeDetailDrawer();
  flyCameraTo(getOverviewPos(), OVERVIEW_TARGET);
}

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-time]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.body.dataset.theme = btn.dataset.time;
    env.setTimePreset(btn.dataset.time);
  });
});

btnLabels.addEventListener('click', () => {
  showLabels = btnLabels.classList.toggle('active');
  labelsEl.style.display = showLabels ? 'block' : 'none';
});

btnCouriers.addEventListener('click', () => {
  const on = btnCouriers.classList.toggle('active');
  sim.setShowCouriers(on);
});

btnFlows.addEventListener('click', () => {
  const on = btnFlows.classList.toggle('active');
  sim.setShowFlows(on);
});

btnPause.addEventListener('click', () => {
  isPaused = btnPause.classList.toggle('active');
  btnPause.innerHTML = isPaused
    ? '<span class="icon">▶</span><span>繼續</span>'
    : '<span class="icon">⏸</span><span>暫停</span>';
});

btnAerial.addEventListener('click', () => {
  isAerial = btnAerial.classList.toggle('active');
  if (isAerial) {
    flyCameraTo(AERIAL_CAM.pos, AERIAL_CAM.target);
  } else {
    flyCameraTo(getOverviewPos(), OVERVIEW_TARGET);
  }
});

function setLogVisibility(visible) {
  showLog = visible;
  btnLog.classList.toggle('active', visible);
  cityLogEl.classList.toggle('hidden', !visible);
  cityLogEl.inert = !visible;
  if (visible) renderLogList();
}

btnLog.addEventListener('click', () => setLogVisibility(!showLog));

btnBgm.addEventListener('click', async () => {
  const on = await audio.toggleBgm();
  btnBgm.classList.toggle('active', on);
});

btnVoice.addEventListener('click', () => {
  const next = !audio.isVoiceEnabled();
  audio.setVoiceEnabled(next);
  btnVoice.classList.toggle('active', next);
  if (!next) audio.stopSpeech(updateVoiceUI);
  else updateVoiceUI('idle');
});

btnSpeakNow.addEventListener('click', () => {
  if (!currentNarration) return;
  if (audio.getSpeechState() === 'playing') {
    audio.stopSpeech(updateVoiceUI);
  } else {
    audio.speak(currentNarration.id, currentNarration.text, updateVoiceUI);
  }
});

document.getElementById('btn-close-log').addEventListener('click', () => setLogVisibility(false));
document.getElementById('btn-close-detail').addEventListener('click', closeDetailDrawer);
document.getElementById('btn-overview').addEventListener('click', resetOverview);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (document.activeElement === searchInput) {
      searchInput.blur();
      return;
    }
    resetOverview();
  }
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveTab(btn.dataset.tab);
    renderSidebar();
  });
});

document.querySelectorAll('.cat-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.cat;
    document.querySelectorAll('.cat-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.cat === activeCategory);
    });
    setActiveTab('islands');
    renderSidebar();
  });
});

searchInput.addEventListener('input', renderSidebar);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function raycastIsland(clientX, clientY) {
  const rect = canvasEl.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(world.islandMeshes, false);
  return hits.length > 0 ? hits[0].object.userData.islandId : null;
}

canvasEl.addEventListener('pointerdown', (e) => {
  if (e.button === 0) downPos = { x: e.clientX, y: e.clientY };
});

canvasEl.addEventListener('pointermove', (e) => {
  if (e.buttons !== 0) return;
  const hitId = raycastIsland(e.clientX, e.clientY);
  canvasEl.style.cursor = hitId ? 'pointer' : 'grab';
});

canvasEl.addEventListener('pointerup', (e) => {
  if (e.button !== 0) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return;

  const hitId = raycastIsland(e.clientX, e.clientY);
  if (hitId) {
    selectIsland(hitId);
  } else if (selectedIslandId || selectedFlowId) {
    closeDetailDrawer();
  }
});

renderSidebar();

const clock = new THREE.Clock();
let simElapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  const simDt = isPaused ? 0 : rawDt;
  simElapsed += simDt;

  env.update(rawDt, simDt, simElapsed);
  world.update(simDt, simElapsed);
  sim.update(simDt, simElapsed);

  if (camGoalPos && camGoalTarget) {
    const lerpAlpha = 1 - Math.exp(-rawDt * 5.2);
    camera.position.lerp(camGoalPos, lerpAlpha);
    controls.target.lerp(camGoalTarget, lerpAlpha);
    if (
      camera.position.distanceTo(camGoalPos) < 0.03 &&
      controls.target.distanceTo(camGoalTarget) < 0.03
    ) {
      camGoalPos = null;
      camGoalTarget = null;
    }
  }

  controls.update();
  renderer.render(scene, camera);
  if (showLabels) {
    labelRenderer.render(scene, camera);
  }
}

animate();
