// Tamanhos de tela: celular só visualiza; tablet usa o painel como gaveta
const PHONE = window.matchMedia('(max-width: 639px)');
const NARROW = window.matchMedia('(max-width: 1023px)');
const COARSE = window.matchMedia('(pointer: coarse)');

/* Multi-Room Architecture Planner — lógica do app (canvas, cômodos, móveis, camadas e exportação). */

const SVG_ICONS = {
  chevronDown: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>',
  chevronRight: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>',
  room: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>',
  door: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7v10M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>',
  window: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm8-2v16M4 12h16"/></svg>',
  furniture: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>',
  eye: '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>',
  eyeOff: '<svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>',
  lock: '<svg class="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>',
  lockOpen: '<svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"/></svg>',
  trash: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>',
  rotate: '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>'
};

// DEFAULT DATA (With user's real 4.0 x 3.0 bedroom & furniture)
const DEFAULT_ROOMS = [
  {
    id: 'room_quarto_solteiro',
    name: 'Quarto Solteiro',
    width: 4.0,
    height: 3.0,
    door: { wall: 'right', pos: 0.2, width: 0.8 },
    windows: [
      { id: 'w1', wall: 'left', pos: 0.8, width: 1.2 },
      { id: 'w2', wall: 'bottom', pos: 1.4, width: 1.2 }
    ],
    items: [
      { id: 'item_1', name: 'Guarda-Roupa', w: 2.0, h: 0.6, x: 0.2, y: 0.1, rotation: 0, color: '#5f9f78' },
      { id: 'item_2', name: 'Cama Solteiro', w: 0.9, h: 2.0, x: 0.2, y: 0.9, rotation: 0, color: '#4f8fe6' },
      { id: 'item_3', name: 'Mesa Estudo', w: 1.5, h: 0.6, x: 1.6, y: 2.3, rotation: 0, color: '#d39a3a' },
      { id: 'item_4', name: 'Cômoda / Ventilador', w: 0.7, h: 0.45, x: 2.3, y: 0.1, rotation: 0, color: '#9a7fe0' },
      { id: 'item_5', name: 'Cadeira Escritório', w: 0.6, h: 0.6, x: 2.2, y: 1.6, rotation: 0, color: '#de6c9b' },
      { id: 'item_6', name: 'Cadeira Extra', w: 0.55, h: 0.55, x: 3.2, y: 2.3, rotation: 0, color: '#2fa3a0' },
      { id: 'item_7', name: 'Banco de Academia', w: 1.25, h: 0.45, x: 1.4, y: 1.0, rotation: 0, color: '#e5705a' }
    ]
  },
  {
    id: 'room_quarto_casal',
    name: 'Quarto Casal',
    width: 4.5,
    height: 3.5,
    door: { wall: 'bottom', pos: 0.3, width: 0.8 },
    windows: [
      { id: 'w_casal_1', wall: 'top', pos: 1.5, width: 1.6 }
    ],
    items: [
      { id: 'it_c1', name: 'Cama Queen', w: 1.6, h: 2.0, x: 1.45, y: 0.2, rotation: 0, color: '#3f7ad9' },
      { id: 'it_c2', name: 'Criado Esquerdo', w: 0.45, h: 0.45, x: 0.9, y: 0.2, rotation: 0, color: '#d39a3a' },
      { id: 'it_c3', name: 'Criado Direito', w: 0.45, h: 0.45, x: 3.15, y: 0.2, rotation: 0, color: '#d39a3a' },
      { id: 'it_c4', name: 'Guarda-Roupa Master', w: 2.6, h: 0.65, x: 0.2, y: 2.7, rotation: 0, color: '#5f9f78' }
    ]
  },
  {
    id: 'room_sala_estar',
    name: 'Sala de Estar',
    width: 5.0,
    height: 4.0,
    door: { wall: 'left', pos: 0.3, width: 0.9 },
    windows: [
      { id: 'w_sala_1', wall: 'right', pos: 1.2, width: 1.8 }
    ],
    items: [
      { id: 'it_s1', name: 'Sofá Retrátil', w: 2.4, h: 1.0, x: 1.3, y: 2.8, rotation: 0, color: '#5b6573' },
      { id: 'it_s2', name: 'Rack & TV', w: 2.0, h: 0.4, x: 1.5, y: 0.2, rotation: 0, color: '#3a414b' },
      { id: 'it_s3', name: 'Mesa de Centro', w: 0.9, h: 0.5, x: 2.05, y: 1.8, rotation: 0, color: '#c4813f' }
    ]
  }
];

// APP STATE
let projectRooms = [];
let currentRoomId = 'room_quarto_solteiro';
let selectedType = null; // 'furniture' | 'door' | 'window' | 'room' | null
let selectedId = null;

// Expandable tree states per room
const treeRoomsState = {};
function getRoomTreeState(roomId) {
  if (!treeRoomsState[roomId]) {
    treeRoomsState[roomId] = {
      room: true,
      openings: true,
      furniture: true
    };
  }
  return treeRoomsState[roomId];
}

// Layer Master Visibility
const layers = {
  openings: true,
  furniture: true
};

// Dragging & Interaction
let isDragging = false;
let isResizing = false;
let isDraggingOpening = false;
let draggedOpening = null;

let dragStartX = 0;
let dragStartY = 0;
let itemStartX = 0;
let itemStartY = 0;
let itemStartW = 0;
let itemStartH = 0;

const canvas = document.getElementById('planCanvas');
let ctx = canvas.getContext('2d');
const WALL_THICKNESS = 0.15; // 15cm

// Toast Helper
function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  toast.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2500);
}

const STORAGE_KEY = 'architecture_planner_rooms_v3';

// Histórico para desfazer/refazer (fotos do projeto a cada alteração salva)
const undoStack = [];
const redoStack = [];
let lastSnapshot = null;
let lastPushAt = 0;
const HISTORY_LIMIT = 80;

function loadSavedProject() {
  // 1. Planta compartilhada por link (#p=...) tem prioridade
  const shared = readProjectFromHash();
  if (shared) {
    projectRooms = shared.rooms;
    if (shared.current) currentRoomId = shared.current;
    history.replaceState(null, '', location.pathname + location.search);
    setTimeout(() => showToast('Planta aberta a partir do link compartilhado.'), 400);
  } else {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) projectRooms = JSON.parse(saved);
      const savedRoom = localStorage.getItem(STORAGE_KEY + '_current');
      if (savedRoom) currentRoomId = savedRoom;
    } catch (e) {
      console.warn('Erro ao carregar do localStorage', e);
    }
  }
  if (!Array.isArray(projectRooms) || projectRooms.length === 0) {
    projectRooms = JSON.parse(JSON.stringify(DEFAULT_ROOMS));
  }
  if (!projectRooms.find(r => r.id === currentRoomId)) {
    currentRoomId = projectRooms[0].id;
  }
  lastSnapshot = JSON.stringify(projectRooms);
  if (shared) persist();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projectRooms));
    localStorage.setItem(STORAGE_KEY + '_current', currentRoomId);
    markSaved();
  } catch (e) {
    console.warn('Erro ao salvar no localStorage', e);
  }
}

function saveProject() {
  const snap = JSON.stringify(projectRooms);
  const now = Date.now();
  // Edições seguidas (digitar um nome, por exemplo) viram um único passo de desfazer
  if (lastSnapshot !== null && snap !== lastSnapshot && now - lastPushAt > 400) {
    undoStack.push(lastSnapshot);
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
  }
  if (snap !== lastSnapshot) { lastPushAt = now; redoStack.length = 0; }
  lastSnapshot = snap;
  persist();
}

function restoreSnapshot(snap) {
  projectRooms = JSON.parse(snap);
  lastSnapshot = snap;
  lastPushAt = 0;
  if (!projectRooms.find(r => r.id === currentRoomId)) currentRoomId = projectRooms[0].id;
  const room = getCurrentRoom();
  if (selectedType === 'furniture' && !room.items.find(i => i.id === selectedId)) { selectedType = null; selectedId = null; }
  if (selectedType === 'window' && !(room.windows || []).find(w => w.id === selectedId)) { selectedType = null; selectedId = null; }
  persist();
  checkCollisions();
  resizeCanvas();
  renderRoomPills();
  updateUI();
}

function undo() {
  if (!undoStack.length) { showToast('Nada para desfazer.'); return; }
  redoStack.push(JSON.stringify(projectRooms));
  restoreSnapshot(undoStack.pop());
  showToast('Desfeito.');
}

function redo() {
  if (!redoStack.length) { showToast('Nada para refazer.'); return; }
  undoStack.push(JSON.stringify(projectRooms));
  restoreSnapshot(redoStack.pop());
  showToast('Refeito.');
}

function markSaved() {
  const el = document.getElementById('saveStatus');
  if (!el) return;
  const t = new Date();
  el.textContent = `Salvo neste navegador às ${t.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}

// ---------- Compartilhar e arquivos ----------
function encodeProject(data) {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeProject(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function cleanRooms(rooms) {
  // Remove estados temporários (colisão) antes de exportar
  return rooms.map(r => ({ ...r, items: (r.items || []).map(({ collision, ...it }) => it) }));
}

function validateProject(data) {
  const rooms = Array.isArray(data) ? data : (data && data.rooms);
  if (!Array.isArray(rooms) || !rooms.length) throw new Error('Arquivo sem cômodos.');
  const WALLS = ['top', 'bottom', 'left', 'right'];
  const num = (v, min, max, def) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def; };
  const text = (v, def) => String(v == null ? def : v).slice(0, 60);
  const color = (v) => (/^#[0-9a-fA-F]{6}$/.test(v) ? v : '#64748b');
  const ident = (v, prefix) => (/^[\w-]{1,40}$/.test(v) ? v : prefix + Math.random().toString(36).slice(2, 9));
  const clean = rooms.slice(0, 30).map(r => {
    if (!r || !Array.isArray(r.items)) throw new Error('Cômodo inválido no arquivo.');
    const out = {
      id: ident(r.id, 'room_'),
      name: text(r.name, 'Cômodo'),
      width: num(r.width, 1, 30, 4),
      height: num(r.height, 1, 30, 3),
      windows: (Array.isArray(r.windows) ? r.windows : []).slice(0, 20).map(w => ({
        id: ident(w.id, 'w_'), wall: WALLS.includes(w.wall) ? w.wall : 'top',
        pos: num(w.pos, 0, 30, 0.5), width: num(w.width, 0.3, 6, 1.2), ...(w.visible === false ? { visible: false } : {})
      })),
      items: r.items.slice(0, 200).map(it => ({
        id: ident(it.id, 'item_'), name: text(it.name, 'Móvel'),
        w: num(it.w, 0.1, 10, 1), h: num(it.h, 0.1, 10, 1),
        x: num(it.x, 0, 30, 0), y: num(it.y, 0, 30, 0),
        rotation: [0, 90, 180, 270].includes(it.rotation) ? it.rotation : 0,
        color: color(it.color),
        ...(it.locked ? { locked: true } : {}), ...(it.visible === false ? { visible: false } : {})
      }))
    };
    if (r.door) {
      out.door = { wall: WALLS.includes(r.door.wall) ? r.door.wall : 'bottom', pos: num(r.door.pos, 0, 30, 0.2), width: num(r.door.width, 0.5, 3, 0.8), ...(r.door.visible === false ? { visible: false } : {}) };
    }
    return out;
  });
  const current = data && typeof data.current === 'string' && clean.find(r => r.id === data.current) ? data.current : null;
  return { rooms: clean, current };
}

function readProjectFromHash() {
  const m = location.hash.match(/^#p=(.+)$/);
  if (!m) return null;
  try {
    return validateProject(decodeProject(m[1]));
  } catch (e) {
    console.warn('Link de planta inválido', e);
    setTimeout(() => showToast('Não foi possível abrir a planta deste link.'), 400);
    return null;
  }
}

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function slugify(name) {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'planta';
}

function getCurrentRoom() {
  const r = projectRooms.find(room => room.id === currentRoomId);
  return r || projectRooms[0];
}

function getItemBounds(item) {
  const isRotated = (item.rotation % 180 !== 0);
  const effW = isRotated ? item.h : item.w;
  const effH = isRotated ? item.w : item.h;
  return {
    effW,
    effH,
    x1: item.x,
    y1: item.y,
    x2: item.x + effW,
    y2: item.y + effH
  };
}

function checkCollisions() {
  const room = getCurrentRoom();
  let hasOverlap = false;

  // Reset collisions
  room.items.forEach(it => { it.collision = false; });

  // Compare pairs
  for (let i = 0; i < room.items.length; i++) {
    const itA = room.items[i];
    if (itA.visible === false) continue;
    const bA = getItemBounds(itA);

    for (let j = i + 1; j < room.items.length; j++) {
      const itB = room.items[j];
      if (itB.visible === false) continue;
      const bB = getItemBounds(itB);

      const overlap = !(bA.x2 <= bB.x1 || bA.x1 >= bB.x2 || bA.y2 <= bB.y1 || bA.y1 >= bB.y2);
      if (overlap) {
        itA.collision = true;
        itB.collision = true;
        hasOverlap = true;
      }
    }
  }

  // Update bottom indicator
  const collisionEl = document.getElementById('statusCollision');
  if (hasOverlap) {
    collisionEl.className = 'text-rose-600 font-bold flex items-center gap-1';
    collisionEl.innerHTML = `
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
      Móveis sobrepostos
    `;
  } else {
    collisionEl.className = 'text-emerald-600 font-medium flex items-center gap-1';
    collisionEl.innerHTML = `
      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
      Sem sobreposição
    `;
  }
}

let scale = 100;
let originX = 50;
let originY = 50;

function resizeCanvas() {
  const room = getCurrentRoom();
  const wrapper = document.getElementById('canvasInner');
  if (!room || !wrapper) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = wrapper.getBoundingClientRect();
  const w = Math.floor(rect.width);
  const h = Math.floor(rect.height);

  if (w < 40 || h < 40) return;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';

  const padding = PHONE.matches ? 30 : 70;
  const availW = Math.max(10, w - padding * 2);
  const availH = Math.max(10, h - padding * 2);

  const totalMetersX = room.width + (WALL_THICKNESS * 2);
  const totalMetersY = room.height + (WALL_THICKNESS * 2);

  scale = Math.max(15, Math.min(availW / totalMetersX, availH / totalMetersY));
  originX = (w - (room.width * scale)) / 2;
  originY = (h - (room.height * scale)) / 2;
}

function worldToScreen(wx, wy) {
  return {
    x: originX + (wx * scale),
    y: originY + (wy * scale)
  };
}

function screenToWorld(sx, sy) {
  return {
    x: (sx - originX) / scale,
    y: (sy - originY) / scale
  };
}

function drawRoom() {
  const room = getCurrentRoom();
  const spOrigin = worldToScreen(0, 0);
  const roomWpx = room.width * scale;
  const roomHpx = room.height * scale;

  // 1. Room Floor background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(spOrigin.x, spOrigin.y, roomWpx, roomHpx);

  // 2. Blueprint Architectural Grid (0.5m interval)
  ctx.strokeStyle = '#e6edf8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0.5; x < room.width; x += 0.5) {
    const p1 = worldToScreen(x, 0);
    const p2 = worldToScreen(x, room.height);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  for (let y = 0.5; y < room.height; y += 0.5) {
    const p1 = worldToScreen(0, y);
    const p2 = worldToScreen(room.width, y);
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
  }
  ctx.stroke();

  // 3. Thick Room Walls
  ctx.strokeStyle = '#0b1f45';
  ctx.lineWidth = WALL_THICKNESS * scale;
  ctx.lineJoin = 'miter';
  ctx.strokeRect(spOrigin.x, spOrigin.y, roomWpx, roomHpx);

  if (!layers.openings) return;

  // 4. DRAW DOOR (Synchronized cutout & swing arc on any wall)
  if (room.door && room.door.visible !== false) {
    const d = room.door;
    const dw = d.width || 0.8;
    const dPos = d.pos !== undefined ? d.pos : 0.2;
    const isDoorSelected = (selectedType === 'door');

    let cutStartX = 0, cutStartY = 0, cutEndX = 0, cutEndY = 0;
    let hingeX = 0, hingeY = 0, leafEndX = 0, leafEndY = 0;
    let startAngle = 0, endAngle = 0;

    if (d.wall === 'right') {
      cutStartX = room.width; cutStartY = dPos;
      cutEndX = room.width; cutEndY = dPos + dw;
      hingeX = room.width; hingeY = dPos;
      leafEndX = room.width - dw; leafEndY = dPos;
      startAngle = Math.PI; endAngle = 0.5 * Math.PI;
    } else if (d.wall === 'bottom') {
      cutStartX = dPos; cutStartY = room.height;
      cutEndX = dPos + dw; cutEndY = room.height;
      hingeX = dPos; hingeY = room.height;
      leafEndX = dPos; leafEndY = room.height - dw;
      startAngle = 1.5 * Math.PI; endAngle = 0;
    } else if (d.wall === 'top') {
      cutStartX = dPos; cutStartY = 0;
      cutEndX = dPos + dw; cutEndY = 0;
      hingeX = dPos; hingeY = 0;
      leafEndX = dPos; leafEndY = dw;
      startAngle = 0.5 * Math.PI; endAngle = 0;
    } else if (d.wall === 'left') {
      cutStartX = 0; cutStartY = dPos;
      cutEndX = 0; cutEndY = dPos + dw;
      hingeX = 0; hingeY = dPos;
      leafEndX = dw; leafEndY = dPos;
      startAngle = 0; endAngle = 0.5 * Math.PI;
    }

    const spCutStart = worldToScreen(cutStartX, cutStartY);
    const spCutEnd = worldToScreen(cutEndX, cutEndY);
    const spHinge = worldToScreen(hingeX, hingeY);
    const spLeafEnd = worldToScreen(leafEndX, leafEndY);
    const rPx = dw * scale;

    // Cutout in thick wall
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = (WALL_THICKNESS * scale) + 1;
    ctx.beginPath();
    ctx.moveTo(spCutStart.x, spCutStart.y);
    ctx.lineTo(spCutEnd.x, spCutEnd.y);
    ctx.stroke();

    ctx.save();

    // Swing Area
    ctx.fillStyle = isDoorSelected ? 'rgba(31, 85, 201, 0.12)' : 'rgba(31, 85, 201, 0.05)';
    ctx.beginPath();
    ctx.moveTo(spHinge.x, spHinge.y);
    ctx.arc(spHinge.x, spHinge.y, rPx, startAngle, endAngle, (d.wall === 'right' || d.wall === 'bottom'));
    ctx.closePath();
    ctx.fill();

    // Swing dashed arc
    ctx.strokeStyle = isDoorSelected ? '#1f55c9' : '#5f8bee';
    ctx.lineWidth = isDoorSelected ? 2.5 : 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(spHinge.x, spHinge.y, rPx, startAngle, endAngle, (d.wall === 'right' || d.wall === 'bottom'));
    ctx.stroke();
    ctx.setLineDash([]);

    // Door leaf
    ctx.strokeStyle = isDoorSelected ? '#1f55c9' : '#1b4c9e';
    ctx.lineWidth = isDoorSelected ? 4 : 3;
    ctx.beginPath();
    ctx.moveTo(spHinge.x, spHinge.y);
    ctx.lineTo(spLeafEnd.x, spLeafEnd.y);
    ctx.stroke();

    // Drag handle node when door is selected
    if (isDoorSelected) {
      const spMid = worldToScreen((cutStartX + cutEndX) / 2, (cutStartY + cutEndY) / 2);
      ctx.fillStyle = '#1f55c9';
      ctx.beginPath();
      ctx.arc(spMid.x, spMid.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  // 5. DRAW WINDOWS
  if (room.windows && room.windows.length > 0) {
    room.windows.forEach(w => {
      if (w.visible === false) return;
      const ww = w.width || 1.2;
      const wPos = w.pos !== undefined ? w.pos : 0.5;
      const isWinSelected = (selectedType === 'window' && selectedId === w.id);

      let x1 = 0, y1 = 0, x2 = 0, y2 = 0;
      if (w.wall === 'bottom') { x1 = wPos; y1 = room.height; x2 = wPos + ww; y2 = room.height; }
      else if (w.wall === 'top') { x1 = wPos; y1 = 0; x2 = wPos + ww; y2 = 0; }
      else if (w.wall === 'left') { x1 = 0; y1 = wPos; x2 = 0; y2 = wPos + ww; }
      else if (w.wall === 'right') { x1 = room.width; y1 = wPos; x2 = room.width; y2 = wPos + ww; }

      const sp1 = worldToScreen(x1, y1);
      const sp2 = worldToScreen(x2, y2);

      // Wall cutout
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (WALL_THICKNESS * scale) + 1;
      ctx.beginPath();
      ctx.moveTo(sp1.x, sp1.y);
      ctx.lineTo(sp2.x, sp2.y);
      ctx.stroke();

      // Glazing frame line
      ctx.strokeStyle = isWinSelected ? '#1f55c9' : '#0284c7';
      ctx.lineWidth = isWinSelected ? 4 : 3;
      ctx.beginPath();
      ctx.moveTo(sp1.x, sp1.y);
      ctx.lineTo(sp2.x, sp2.y);
      ctx.stroke();

      // Drag handle node when window is selected
      if (isWinSelected) {
        const spMid = worldToScreen((x1 + x2) / 2, (y1 + y2) / 2);
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(spMid.x, spMid.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  }
}

function drawFurniture(item) {
  if (!layers.furniture || item.visible === false) return;

  const isSelected = (selectedType === 'furniture' && selectedId === item.id);
  const isHover = !isSelected && hoverKey === 'furniture:' + item.id;
  const isRotated = (item.rotation % 180 !== 0);
  const b = getItemBounds(item);

  const spCorner = worldToScreen(item.x, item.y);
  const wPx = b.effW * scale;
  const hPx = b.effH * scale;

  ctx.save();

  // Shadow
  ctx.shadowColor = isSelected ? 'rgba(31, 85, 201, 0.28)' : 'rgba(0, 0, 0, 0.08)';
  ctx.shadowBlur = isSelected ? 12 : 6;
  ctx.shadowOffsetY = isSelected ? 4 : 2;

  // Main Fill Body
  ctx.fillStyle = item.collision ? '#fee2e2' : (item.color || '#4f8fe6') + '38';
  ctx.fillRect(spCorner.x, spCorner.y, wPx, hPx);

  // Stroke Outline
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = item.collision ? '#ef4444' : (isSelected ? '#1f55c9' : (item.color || '#3b82f6'));
  ctx.lineWidth = isSelected ? 3 : (isHover ? 3 : 2);
  ctx.strokeRect(spCorner.x, spCorner.y, wPx, hPx);
  if (isHover) {
    ctx.fillStyle = 'rgba(31, 85, 201, 0.06)';
    ctx.fillRect(spCorner.x, spCorner.y, wPx, hPx);
  }
  if (isSelected) {
    // Contorno externo tracejado deixa claro o que está selecionado
    ctx.strokeStyle = 'rgba(31, 85, 201, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(spCorner.x - 5, spCorner.y - 5, wPx + 10, hPx + 10);
    ctx.setLineDash([]);
  }
  if (item.locked) {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.9)';
    ctx.font = '500 10px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('travado', spCorner.x + wPx - 4, spCorner.y + 8);
  }

  // Orientation Marker (Directional Notch / Backrest indicator)
  ctx.fillStyle = isSelected ? '#1f55c9' : (item.color || '#3b82f6');
  const notchH = Math.min(6, hPx * 0.15);
  ctx.fillRect(spCorner.x, spCorner.y, wPx, notchH);

  // Furniture Name & Dimensions (always horizontal and legible)
  ctx.fillStyle = isSelected ? '#091b3d' : '#1e293b';
  ctx.font = '600 11px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerX = spCorner.x + (wPx / 2);
  const centerY = spCorner.y + (hPx / 2);

  if (hPx >= 30 && wPx >= 35) {
    ctx.fillText(item.name, centerX, centerY - (hPx > 45 ? 6 : 0));
    if (hPx > 45) {
      ctx.fillStyle = '#64748b';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(`${br(b.effW)} × ${br(b.effH)}`, centerX, centerY + 8);
    }
  }

  // Corner Resize Handle for selected item
  if (isSelected && !item.locked) {
    const resizeHandleX = spCorner.x + wPx;
    const resizeHandleY = spCorner.y + hPx;

    ctx.fillStyle = '#1f55c9';
    ctx.beginPath();
    ctx.arc(resizeHandleX, resizeHandleY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.restore();
}


// ---------- Cotas (linhas de medida, como na prancha de arquitetura) ----------
function br(v, d = 2) {
  return v.toFixed(d).replace('.', ',');
}

function fmtMeters(v) {
  return v.toFixed(2).replace('.', ',') + ' m';
}

// Desenha uma cota entre dois pontos do mundo, deslocada `offsetPx` para fora (normal à esquerda do vetor)
function drawDimension(wx1, wy1, wx2, wy2, offsetPx, label, color = '#5b636e', chip = 'rgba(255, 255, 255, 0.95)') {
  const a = worldToScreen(wx1, wy1);
  const b = worldToScreen(wx2, wy2);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 24) return;
  const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
  const nx = uy, ny = -ux; // normal
  const p1 = { x: a.x + nx * offsetPx, y: a.y + ny * offsetPx };
  const p2 = { x: b.x + nx * offsetPx, y: b.y + ny * offsetPx };

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1;

  // Linhas de chamada
  ctx.beginPath();
  const ext = 4;
  ctx.moveTo(a.x + nx * (Math.sign(offsetPx) * 3), a.y + ny * (Math.sign(offsetPx) * 3));
  ctx.lineTo(p1.x + nx * Math.sign(offsetPx) * ext, p1.y + ny * Math.sign(offsetPx) * ext);
  ctx.moveTo(b.x + nx * (Math.sign(offsetPx) * 3), b.y + ny * (Math.sign(offsetPx) * 3));
  ctx.lineTo(p2.x + nx * Math.sign(offsetPx) * ext, p2.y + ny * Math.sign(offsetPx) * ext);
  // Linha de cota
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();

  // Marcas oblíquas nas pontas (tick de arquitetura)
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  [p1, p2].forEach(p => {
    const t = 4;
    ctx.moveTo(p.x - (ux + nx) * t, p.y - (uy + ny) * t);
    ctx.lineTo(p.x + (ux + nx) * t, p.y + (uy + ny) * t);
  });
  ctx.stroke();

  // Texto centralizado sobre a linha, com fundo para não cruzar o traço
  const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  const tw = ctx.measureText(label).width;
  ctx.translate(mx, my);
  if (Math.abs(uy) > Math.abs(ux)) ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = chip;
  ctx.fillRect(-tw / 2 - 4, -8, tw + 8, 16);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 0.5);
  ctx.restore();
}

// onBlue: na tela a planta fica sobre o papel azul (cota em amarelo); na imagem exportada o fundo é branco
function drawRoomDimensions(room, onBlue = true) {
  const wallPx = (WALL_THICKNESS / 2) * scale;
  const color = onBlue ? '#ffd95c' : '#1b4c9e';
  const chip = onBlue ? '#143a7b' : '#ffffff';
  // Largura em cima (vetor da direita para a esquerda faz a normal apontar para cima) e altura à esquerda
  drawDimension(room.width, 0, 0, 0, -(wallPx + 22), fmtMeters(room.width), color, chip);
  drawDimension(0, 0, 0, room.height, -(wallPx + 22), fmtMeters(room.height), color, chip);
}

function drawSelectionDimensions(item) {
  const b = getItemBounds(item);
  const c = '#1f55c9';
  drawDimension(item.x, item.y, item.x + b.effW, item.y, 20, fmtMeters(b.effW), c);
  drawDimension(item.x + b.effW, item.y, item.x + b.effW, item.y + b.effH, 20, fmtMeters(b.effH), c);
}

function getPointerWorldPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return screenToWorld(clientX - rect.left, clientY - rect.top);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  if (l2 === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function hitTestOpenings(worldPos) {
  if (!layers.openings) return null;
  const room = getCurrentRoom();

  // Door Test
  if (room.door && room.door.visible !== false) {
    const d = room.door;
    const dw = d.width || 0.8;
    const dPos = d.pos !== undefined ? d.pos : 0.2;
    let cX1 = 0, cY1 = 0, cX2 = 0, cY2 = 0, hX = 0, hY = 0;

    if (d.wall === 'right') {
      hX = room.width; hY = dPos;
      cX1 = room.width; cY1 = dPos; cX2 = room.width; cY2 = dPos + dw;
    } else if (d.wall === 'bottom') {
      hX = dPos; hY = room.height;
      cX1 = dPos; cY1 = room.height; cX2 = dPos + dw; cY2 = room.height;
    } else if (d.wall === 'top') {
      hX = dPos; hY = 0;
      cX1 = dPos; cY1 = 0; cX2 = dPos + dw; cY2 = 0;
    } else if (d.wall === 'left') {
      hX = 0; hY = dPos;
      cX1 = 0; cY1 = dPos; cX2 = 0; cY2 = dPos + dw;
    }

    const distCut = distToSegment(worldPos.x, worldPos.y, cX1, cY1, cX2, cY2);
    const distHinge = Math.hypot(worldPos.x - hX, worldPos.y - hY);

    if (distCut <= 0.35 || distHinge <= dw + 0.15) {
      const currentAxisCoord = (d.wall === 'top' || d.wall === 'bottom') ? worldPos.x : worldPos.y;
      return {
        type: 'door',
        id: 'door',
        target: d,
        offset: currentAxisCoord - dPos
      };
    }
  }

  // Windows Test
  if (room.windows && room.windows.length > 0) {
    for (let i = room.windows.length - 1; i >= 0; i--) {
      const w = room.windows[i];
      if (w.visible === false) continue;
      const ww = w.width || 1.2;
      const wPos = w.pos !== undefined ? w.pos : 0.5;
      let x1 = 0, y1 = 0, x2 = 0, y2 = 0;

      if (w.wall === 'bottom') { x1 = wPos; y1 = room.height; x2 = wPos + ww; y2 = room.height; }
      else if (w.wall === 'top') { x1 = wPos; y1 = 0; x2 = wPos + ww; y2 = 0; }
      else if (w.wall === 'left') { x1 = 0; y1 = wPos; x2 = 0; y2 = wPos + ww; }
      else if (w.wall === 'right') { x1 = room.width; y1 = wPos; x2 = room.width; y2 = wPos + ww; }

      if (distToSegment(worldPos.x, worldPos.y, x1, y1, x2, y2) <= 0.35) {
        const currentAxisCoord = (w.wall === 'top' || w.wall === 'bottom') ? worldPos.x : worldPos.y;
        return {
          type: 'window',
          id: w.id,
          target: w,
          offset: currentAxisCoord - wPos
        };
      }
    }
  }

  return null;
}

// Tolerâncias de clique em pixels de tela (independem do zoom da planta)
const HANDLE_RADIUS_PX = 12;
const OPENING_TOLERANCE_PX = 12;
const DRAG_THRESHOLD_PX = 4;
// Dedo é menos preciso que o mouse: alvos maiores e arraste só depois de um movimento claro
let touchInput = false;

function pxToWorld(px) { return px / scale; }

function getSelectedItem() {
  if (selectedType !== 'furniture' || !selectedId) return null;
  return getCurrentRoom().items.find(it => it.id === selectedId) || null;
}

function hitTestResizeHandle(worldPos) {
  const item = getSelectedItem();
  if (!item || item.locked || item.visible === false || !layers.furniture) return false;
  const b = getItemBounds(item);
  const dist = Math.hypot(worldPos.x - (item.x + b.effW), worldPos.y - (item.y + b.effH));
  return dist <= pxToWorld(HANDLE_RADIUS_PX * (touchInput ? 2 : 1));
}

function pointInItem(worldPos, item) {
  const b = getItemBounds(item);
  return worldPos.x >= b.x1 && worldPos.x <= b.x2 && worldPos.y >= b.y1 && worldPos.y <= b.y2;
}

// Móvel sob o cursor. O selecionado tem prioridade (dá para arrastar mesmo sobreposto);
// depois vale o que está desenhado por cima. Móveis travados também podem ser selecionados.
function hitTestFurniture(worldPos) {
  if (!layers.furniture) return null;
  const room = getCurrentRoom();
  const sel = getSelectedItem();
  if (sel && sel.visible !== false && pointInItem(worldPos, sel)) return sel;
  for (let i = room.items.length - 1; i >= 0; i--) {
    const item = room.items[i];
    if (item.visible === false) continue;
    if (pointInItem(worldPos, item)) return item;
  }
  return null;
}

function hitTestOpenings(worldPos, { includeSwing = true } = {}) {
  if (!layers.openings) return null;
  const room = getCurrentRoom();
  const tol = Math.max(pxToWorld(OPENING_TOLERANCE_PX * (touchInput ? 1.6 : 1)), WALL_THICKNESS / 2 + 0.02);

  const segmentOf = (wall, pos, width) => {
    if (wall === 'bottom') return [pos, room.height, pos + width, room.height];
    if (wall === 'top') return [pos, 0, pos + width, 0];
    if (wall === 'left') return [0, pos, 0, pos + width];
    return [room.width, pos, room.width, pos + width];
  };
  const axisOf = (wall) => (wall === 'top' || wall === 'bottom') ? worldPos.x : worldPos.y;

  if (room.windows) {
    for (let i = room.windows.length - 1; i >= 0; i--) {
      const w = room.windows[i];
      if (w.visible === false) continue;
      const ww = w.width || 1.2;
      const wPos = w.pos !== undefined ? w.pos : 0.5;
      const [x1, y1, x2, y2] = segmentOf(w.wall, wPos, ww);
      if (distToSegment(worldPos.x, worldPos.y, x1, y1, x2, y2) <= tol) {
        return { type: 'window', id: w.id, target: w, offset: axisOf(w.wall) - wPos };
      }
    }
  }

  if (room.door && room.door.visible !== false) {
    const d = room.door;
    const dw = d.width || 0.8;
    const dPos = d.pos !== undefined ? d.pos : 0.2;
    const [x1, y1, x2, y2] = segmentOf(d.wall, dPos, dw);
    const onCut = distToSegment(worldPos.x, worldPos.y, x1, y1, x2, y2) <= tol;
    // Área de abertura da folha: só conta dentro do cômodo e quando não há móvel ali
    const inside = worldPos.x >= 0 && worldPos.y >= 0 && worldPos.x <= room.width && worldPos.y <= room.height;
    const onSwing = includeSwing && inside && Math.hypot(worldPos.x - x1, worldPos.y - y1) <= dw;
    if (onCut || onSwing) {
      return { type: 'door', id: 'door', target: d, offset: axisOf(d.wall) - dPos };
    }
  }
  return null;
}

// Pointer events: mouse, caneta e toque com o mesmo código
canvas.style.touchAction = 'none';
canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerup', onPointerUp);
canvas.addEventListener('pointercancel', onPointerUp);
canvas.addEventListener('pointerleave', () => { if (!pointerActive) setHover(null); });

let pointerActive = false;
let pointerStartScreen = { x: 0, y: 0 };
let dragArmed = false; // clique no móvel: só começa a mover depois de DRAG_THRESHOLD_PX
let hoverKey = null;

function setHover(key) {
  hoverKey = key;
}

function screenPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function onPointerDown(e) {
  if (PHONE.matches) return; // no celular a planta é só para ver
  if (e.button !== undefined && e.button !== 0) return;
  touchInput = e.pointerType === 'touch';
  const worldPos = getPointerWorldPos(e);
  pointerActive = true;
  pointerStartScreen = screenPos(e);
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  canvas.focus({ preventScroll: true });

  // 1. Alça de redimensionar do móvel selecionado
  if (hitTestResizeHandle(worldPos)) {
    const item = getSelectedItem();
    isResizing = true;
    itemStartW = item.w;
    itemStartH = item.h;
    dragStartX = worldPos.x;
    dragStartY = worldPos.y;
    e.preventDefault();
    return;
  }

  // 2. Porta ou janela exatamente sobre a parede
  const wallHit = hitTestOpenings(worldPos, { includeSwing: false });
  // 3. Móveis (antes da área de abertura da porta, que ocupa espaço do piso)
  const hit = wallHit ? null : hitTestFurniture(worldPos);
  const openingHit = wallHit || (hit ? null : hitTestOpenings(worldPos));

  if (hit) {
    const changed = !(selectedType === 'furniture' && selectedId === hit.id);
    selectedType = 'furniture';
    selectedId = hit.id;
    if (!hit.locked) {
      dragArmed = true;
      dragStartX = worldPos.x;
      dragStartY = worldPos.y;
      itemStartX = hit.x;
      itemStartY = hit.y;
    } else {
      showToast(`'${hit.name}' está travado. Destrave na lista para mover.`);
    }
    if (changed) updateUI();
    e.preventDefault();
    return;
  }

  if (openingHit) {
    selectedType = openingHit.type;
    selectedId = openingHit.id;
    isDraggingOpening = true;
    draggedOpening = openingHit;
    updateUI();
    e.preventDefault();
    return;
  }

  // 4. Piso vazio: seleciona o cômodo
  if (selectedType !== 'room' || selectedId !== currentRoomId) {
    selectedType = 'room';
    selectedId = currentRoomId;
    updateUI();
  }
}

function updateCursor(worldPos) {
  if (isDragging || isResizing || isDraggingOpening) {
    canvas.style.cursor = isResizing ? 'nwse-resize' : 'grabbing';
    return;
  }
  if (hitTestResizeHandle(worldPos)) { canvas.style.cursor = 'nwse-resize'; setHover(null); return; }
  const wallHit = hitTestOpenings(worldPos, { includeSwing: false });
  const item = wallHit ? null : hitTestFurniture(worldPos);
  if (item) {
    canvas.style.cursor = item.locked ? 'not-allowed' : 'grab';
    setHover('furniture:' + item.id);
    return;
  }
  const opening = wallHit || hitTestOpenings(worldPos);
  if (opening) {
    canvas.style.cursor = 'grab';
    setHover(opening.type + ':' + opening.id);
    return;
  }
  canvas.style.cursor = 'default';
  setHover(null);
}

function onPointerMove(e) {
  const worldPos = getPointerWorldPos(e);
  const room = getCurrentRoom();

  if (!pointerActive) {
    updateCursor(worldPos);
    if (worldPos.x >= 0 && worldPos.y >= 0 && worldPos.x <= room.width && worldPos.y <= room.height) {
      document.getElementById('statusCoords').textContent = `X ${br(worldPos.x)} m · Y ${br(worldPos.y)} m`;
    }
    return;
  }

  // Só começa a arrastar o móvel depois de um pequeno deslocamento: clique simples não mexe nele
  if (dragArmed && !isDragging) {
    const sp = screenPos(e);
    if (Math.hypot(sp.x - pointerStartScreen.x, sp.y - pointerStartScreen.y) >= DRAG_THRESHOLD_PX * (touchInput ? 2 : 1)) {
      isDragging = true;
      dragArmed = false;
    }
  }
  updateCursor(worldPos);

  // Porta e janelas deslizam pela parede mais próxima
  if (isDraggingOpening && draggedOpening) {
    const item = draggedOpening.target;
    const openingWidth = item.width || 0.8;
    const dists = {
      top: Math.abs(worldPos.y),
      bottom: Math.abs(worldPos.y - room.height),
      left: Math.abs(worldPos.x),
      right: Math.abs(worldPos.x - room.width)
    };
    const targetWall = Object.keys(dists).reduce((a, b) => (dists[a] <= dists[b] ? a : b));
    item.wall = targetWall;

    const horizontal = (targetWall === 'top' || targetWall === 'bottom');
    const maxPos = Math.max(0.05, (horizontal ? room.width : room.height) - openingWidth - 0.05);
    const rawPos = (horizontal ? worldPos.x : worldPos.y) - (openingWidth / 2);
    const clamped = Math.max(0.05, Math.min(maxPos, rawPos));
    item.pos = Math.round(clamped * 20) / 20; // passo de 5 cm

    syncInspectorValues();
    document.getElementById('statusCoords').textContent = `${draggedOpening.type === 'door' ? 'Porta' : 'Janela'} na parede ${WALL_NAMES[item.wall]} · ${br(item.pos)} m`;
    if (e.cancelable) e.preventDefault();
    return;
  }

  if (isResizing) {
    const item = getSelectedItem();
    if (item) {
      const dx = worldPos.x - dragStartX;
      const dy = worldPos.y - dragStartY;
      const isRotated = (item.rotation % 180 !== 0);
      const snap = (v) => Math.round(v * 20) / 20; // 5 cm
      if (isRotated) {
        item.h = snap(Math.max(0.2, Math.min(6.0, itemStartH + dx)));
        item.w = snap(Math.max(0.2, Math.min(6.0, itemStartW + dy)));
      } else {
        item.w = snap(Math.max(0.2, Math.min(6.0, itemStartW + dx)));
        item.h = snap(Math.max(0.2, Math.min(6.0, itemStartH + dy)));
      }
      checkCollisions();
      syncInspectorValues();
      const b = getItemBounds(item);
      document.getElementById('statusCoords').textContent = `${br(b.effW)} × ${br(b.effH)} m`;
    }
    if (e.cancelable) e.preventDefault();
    return;
  }

  if (isDragging) {
    const item = getSelectedItem();
    if (item) {
      const b = getItemBounds(item);
      const free = e.altKey; // Alt: sem encaixe na grade
      let newX = itemStartX + (worldPos.x - dragStartX);
      let newY = itemStartY + (worldPos.y - dragStartY);
      if (!free) {
        newX = Math.round(newX * 40) / 40; // passo de 2,5 cm
        newY = Math.round(newY * 40) / 40;
      }
      // Encaixe magnético nas paredes (8 px) e limites do cômodo
      const mag = pxToWorld(8);
      if (newX < mag) newX = 0;
      if (newY < mag) newY = 0;
      if (newX + b.effW > room.width - mag) newX = room.width - b.effW;
      if (newY + b.effH > room.height - mag) newY = room.height - b.effH;
      item.x = Math.max(0, newX);
      item.y = Math.max(0, newY);

      checkCollisions();
      syncInspectorValues();
      document.getElementById('statusCoords').textContent = `X ${br(item.x)} m · Y ${br(item.y)} m`;
    }
    if (e.cancelable) e.preventDefault();
  }
}

function onPointerUp(e) {
  if (isDragging || isResizing || isDraggingOpening) {
    saveProject();
    if (isResizing || isDragging) renderInspector();
  }
  pointerActive = false;
  dragArmed = false;
  isDragging = false;
  isResizing = false;
  isDraggingOpening = false;
  draggedOpening = null;
  try { if (e && e.pointerId !== undefined) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  if (e && e.clientX !== undefined) updateCursor(getPointerWorldPos(e));
}

const WALL_NAMES = { top: 'de cima', bottom: 'de baixo', left: 'esquerda', right: 'direita' };

// Move o item selecionado pelo teclado (setas). Retorna true se algo mudou.
function nudgeSelection(dx, dy) {
  const room = getCurrentRoom();
  if (selectedType === 'furniture') {
    const item = getSelectedItem();
    if (!item) return false;
    if (item.locked) { showToast(`'${item.name}' está travado.`); return false; }
    const b = getItemBounds(item);
    const nx = Math.max(0, Math.min(room.width - b.effW, item.x + dx));
    const ny = Math.max(0, Math.min(room.height - b.effH, item.y + dy));
    item.x = Math.round(nx * 1000) / 1000;
    item.y = Math.round(ny * 1000) / 1000;
    checkCollisions();
    syncInspectorValues();
    document.getElementById('statusCoords').textContent = `X ${br(item.x)} m · Y ${br(item.y)} m`;
    return true;
  }
  if (selectedType === 'door' || selectedType === 'window') {
    const target = selectedType === 'door' ? room.door : (room.windows || []).find(w => w.id === selectedId);
    if (!target) return false;
    const horizontal = (target.wall === 'top' || target.wall === 'bottom');
    const delta = horizontal ? dx : dy;
    if (!delta) return false;
    const width = target.width || (selectedType === 'door' ? 0.8 : 1.2);
    const maxPos = Math.max(0.05, (horizontal ? room.width : room.height) - width - 0.05);
    target.pos = Math.round(Math.max(0.05, Math.min(maxPos, target.pos + delta)) * 1000) / 1000;
    syncInspectorValues();
    document.getElementById('statusCoords').textContent = `${selectedType === 'door' ? 'Porta' : 'Janela'} na parede ${WALL_NAMES[target.wall]} · ${br(target.pos)} m`;
    return true;
  }
  return false;
}

function rotateSelectedItem() {
  if (selectedType !== 'furniture' || !selectedId) return;
  const room = getCurrentRoom();
  const item = room.items.find(it => it.id === selectedId);
  if (!item) return;
  if (item.locked) { showToast(`'${item.name}' está travado.`); return; }

  item.rotation = (item.rotation + 90) % 360;

  // Keep inside bounds
  const b = getItemBounds(item);
  if (item.x + b.effW > room.width) item.x = Math.max(0, room.width - b.effW);
  if (item.y + b.effH > room.height) item.y = Math.max(0, room.height - b.effH);

  checkCollisions();
  saveProject();
  renderLayersTree();
  updateUI();
  showToast(`'${item.name}' girado para ${item.rotation}°`);
}

function renderLayersTree() {
  const treeContainer = document.getElementById('layersTreeRoot');
  treeContainer.innerHTML = '';

  document.getElementById('treeStatsBadge').textContent = `${projectRooms.length} cômodo${projectRooms.length > 1 ? "s" : ""}`;

  projectRooms.forEach((room) => {
    const roomState = getRoomTreeState(room.id);
    const isActiveRoom = (room.id === currentRoomId);
    const isRoomSelected = (selectedType === 'room' && selectedId === room.id && isActiveRoom);

    // --- ROOM NODE ---
    const roomNode = document.createElement('div');
    roomNode.className = `rounded-lg overflow-hidden border transition ${
      isActiveRoom ? 'border-purple-200 bg-purple-50/20' : 'border-slate-100 bg-white'
    }`;

    const roomHeader = document.createElement('div');
    roomHeader.className = `flex items-center justify-between p-2.5 rounded-md cursor-pointer transition ${
      isRoomSelected 
        ? 'bg-purple-100 text-purple-900 font-bold' 
        : isActiveRoom
        ? 'bg-purple-50/80 hover:bg-purple-100/60 text-slate-800'
        : 'hover:bg-slate-50 text-slate-700'
    }`;

    roomHeader.innerHTML = `
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <button class="btn-toggle-room p-1 text-slate-400 hover:text-purple-700 rounded transition shrink-0">
          ${roomState.room ? SVG_ICONS.chevronDown : SVG_ICONS.chevronRight}
        </button>
        <span class="${isActiveRoom ? 'text-purple-700' : 'text-slate-400'} shrink-0">${SVG_ICONS.room}</span>
        <span class="text-xs font-bold truncate ${isActiveRoom ? 'text-purple-950' : 'text-slate-700'}">${esc(room.name)}</span>
        <span class="text-[10px] text-slate-400 font-mono">${br(room.width, 1)} × ${br(room.height, 1)} m</span>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        ${isActiveRoom ? '<span class="text-[9px] bg-purple-700 text-white font-bold px-2 py-0.5 rounded-full">Ativo</span>' : ''}
      </div>
    `;

    roomHeader.querySelector('.btn-toggle-room').addEventListener('click', (e) => {
      e.stopPropagation();
      roomState.room = !roomState.room;
      renderLayersTree();
    });

    roomHeader.addEventListener('click', () => {
      if (currentRoomId !== room.id) {
        currentRoomId = room.id;
        selectedType = 'room';
        selectedId = room.id;
        resizeCanvas();
        updateUI();
      } else {
        selectedType = 'room';
        selectedId = room.id;
        updateUI();
      }
    });

    roomNode.appendChild(roomHeader);

    // CHILDREN
    if (roomState.room) {
      const roomChildren = document.createElement('div');
      roomChildren.className = 'pl-3.5 pr-2 py-1.5 space-y-1.5 border-l-2 border-purple-100 ml-4 my-1.5';

      // --- OPENINGS FOLDER ---
      const openingsCount = (room.door ? 1 : 0) + (room.windows ? room.windows.length : 0);
      const openingsNode = document.createElement('div');
      openingsNode.className = 'rounded-md';

      const openingsHeader = document.createElement('div');
      openingsHeader.className = 'flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-100/60 text-slate-700 cursor-pointer transition';
      openingsHeader.innerHTML = `
        <div class="flex items-center gap-1.5 min-w-0">
          <button class="btn-toggle-openings p-0.5 text-slate-400 hover:text-purple-700 rounded transition shrink-0">
            ${roomState.openings ? SVG_ICONS.chevronDown : SVG_ICONS.chevronRight}
          </button>
          <span class="text-indigo-600 shrink-0">${SVG_ICONS.door}</span>
          <span class="text-[11px] font-bold text-slate-700">Portas & Janelas</span>
          <span class="text-[9px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded-full">${openingsCount}</span>
        </div>
        ${isActiveRoom ? `
          <button class="btn-eye-openings p-1 text-slate-400 hover:text-purple-700 rounded transition shrink-0" title="Exibir/Ocultar Camada">
            ${layers.openings ? SVG_ICONS.eye : SVG_ICONS.eyeOff}
          </button>
        ` : ''}
      `;

      openingsHeader.querySelector('.btn-toggle-openings').addEventListener('click', (e) => {
        e.stopPropagation();
        roomState.openings = !roomState.openings;
        renderLayersTree();
      });

      const eyeOpeningsBtn = openingsHeader.querySelector('.btn-eye-openings');
      if (eyeOpeningsBtn) {
        eyeOpeningsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          layers.openings = !layers.openings;
          if (!layers.openings && (selectedType === 'door' || selectedType === 'window')) {
            selectedType = null;
            selectedId = null;
          }
          renderLayersTree();
          updateUI();
          showToast(`Portas & Janelas: ${layers.openings ? 'Visíveis' : 'Ocultadas'}`);
        });
      }

      openingsNode.appendChild(openingsHeader);

      if (roomState.openings) {
        const openingsList = document.createElement('div');
        openingsList.className = 'pl-4 space-y-1 border-l border-slate-100 ml-2.5 my-1';

        // Door leaf
        if (room.door) {
          const isDoorSel = (isActiveRoom && selectedType === 'door');
          const doorItem = document.createElement('div');
          doorItem.className = `flex items-center justify-between p-1.5 rounded-lg cursor-pointer transition text-xs ${
            isDoorSel ? 'bg-purple-100 text-purple-900 font-bold' : 'hover:bg-slate-100/60 text-slate-700'
          }`;

          doorItem.innerHTML = `
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="text-purple-600 shrink-0">${SVG_ICONS.door}</span>
              <span class="truncate">Porta de Entrada</span>
              <span class="text-[10px] text-slate-400 font-mono">${br(room.door.width || 0.8)} m · parede ${WALL_NAMES[room.door.wall] || ''}</span>
            </div>
          `;

          doorItem.addEventListener('click', () => {
            if (currentRoomId !== room.id) {
              currentRoomId = room.id;
              resizeCanvas();
            }
            selectedType = 'door';
            selectedId = 'door';
            updateUI();
          });

          openingsList.appendChild(doorItem);
        }

        // Window leaves
        if (room.windows) {
          room.windows.forEach((win, index) => {
            const isWinSel = (isActiveRoom && selectedType === 'window' && selectedId === win.id);
            const winItem = document.createElement('div');
            winItem.className = `flex items-center justify-between p-1.5 rounded-lg cursor-pointer transition text-xs ${
              isWinSel ? 'bg-purple-100 text-purple-900 font-bold' : 'hover:bg-slate-100/60 text-slate-700'
            }`;

            winItem.innerHTML = `
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-sky-500 shrink-0">${SVG_ICONS.window}</span>
                <span class="truncate">Janela ${index + 1}</span>
                <span class="text-[10px] text-slate-400 font-mono">${br(win.width || 1.2)} m · parede ${WALL_NAMES[win.wall] || ''}</span>
              </div>
            `;

            winItem.addEventListener('click', () => {
              if (currentRoomId !== room.id) {
                currentRoomId = room.id;
                resizeCanvas();
              }
              selectedType = 'window';
              selectedId = win.id;
              updateUI();
            });

            openingsList.appendChild(winItem);
          });
        }

        openingsNode.appendChild(openingsList);
      }

      roomChildren.appendChild(openingsNode);

      // --- FURNITURE FOLDER ---
      const furnitureNode = document.createElement('div');
      furnitureNode.className = 'rounded-md';

      const furnitureHeader = document.createElement('div');
      furnitureHeader.className = 'flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-100/60 text-slate-700 cursor-pointer transition';
      furnitureHeader.innerHTML = `
        <div class="flex items-center gap-1.5 min-w-0">
          <button class="btn-toggle-furniture p-0.5 text-slate-400 hover:text-purple-700 rounded transition shrink-0">
            ${roomState.furniture ? SVG_ICONS.chevronDown : SVG_ICONS.chevronRight}
          </button>
          <span class="text-purple-600 shrink-0">${SVG_ICONS.furniture}</span>
          <span class="text-[11px] font-bold text-slate-700">Móveis</span>
          <span class="text-[9px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded-full">${room.items.length}</span>
        </div>
        ${isActiveRoom ? `
          <button class="btn-eye-furniture p-1 text-slate-400 hover:text-purple-700 rounded transition shrink-0" title="Exibir/Ocultar Camada">
            ${layers.furniture ? SVG_ICONS.eye : SVG_ICONS.eyeOff}
          </button>
        ` : ''}
      `;

      furnitureHeader.querySelector('.btn-toggle-furniture').addEventListener('click', (e) => {
        e.stopPropagation();
        roomState.furniture = !roomState.furniture;
        renderLayersTree();
      });

      const eyeFurnBtn = furnitureHeader.querySelector('.btn-eye-furniture');
      if (eyeFurnBtn) {
        eyeFurnBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          layers.furniture = !layers.furniture;
          if (!layers.furniture && selectedType === 'furniture') {
            selectedType = null;
            selectedId = null;
          }
          checkCollisions();
          renderLayersTree();
          updateUI();
          showToast(`Móveis: ${layers.furniture ? 'Visíveis' : 'Ocultados'}`);
        });
      }

      furnitureNode.appendChild(furnitureHeader);

      if (roomState.furniture) {
        const furnitureList = document.createElement('div');
        furnitureList.className = 'pl-4 space-y-1 border-l border-slate-100 ml-2.5 my-1';

        if (room.items.length === 0) {
          furnitureList.innerHTML = '<div class="text-[11px] text-slate-400 py-1 pl-1">Nenhum móvel cadastrado</div>';
        } else {
          room.items.forEach(it => {
            const isFurnSel = (isActiveRoom && selectedType === 'furniture' && selectedId === it.id);
            const b = getItemBounds(it);

            const furnItem = document.createElement('div');
            furnItem.className = `flex items-center justify-between p-1.5 rounded-lg cursor-pointer transition text-xs ${
              isFurnSel ? 'bg-purple-100 text-purple-900 font-bold' : 'hover:bg-slate-100/60 text-slate-700'
            } ${it.visible === false ? 'opacity-40' : ''}`;

            furnItem.innerHTML = `
              <div class="flex items-center gap-1.5 min-w-0 mr-1">
                <span class="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-slate-200" style="background-color: ${esc(it.color)}"></span>
                <span class="truncate">${esc(it.name)}</span>
                <span class="text-[10px] text-slate-400 font-mono shrink-0">${br(b.effW)} × ${br(b.effH)}</span>
              </div>
              <div class="flex items-center gap-0.5 shrink-0">
                <button class="btn-item-lock p-1 text-slate-400 hover:text-slate-700 rounded transition" title="${it.locked ? 'Desbloquear' : 'Travar'}">
                  ${it.locked ? SVG_ICONS.lock : SVG_ICONS.lockOpen}
                </button>
                <button class="btn-item-eye p-1 text-slate-400 hover:text-purple-700 rounded transition" title="${it.visible !== false ? 'Ocultar' : 'Exibir'}">
                  ${it.visible !== false ? SVG_ICONS.eye : SVG_ICONS.eyeOff}
                </button>
              </div>
            `;

            furnItem.addEventListener('click', (e) => {
              if (e.target.closest('button')) return;
              if (currentRoomId !== room.id) {
                currentRoomId = room.id;
                resizeCanvas();
              }
              selectedType = 'furniture';
              selectedId = it.id;
              updateUI();
            });

            furnItem.querySelector('.btn-item-lock').addEventListener('click', (e) => {
              e.stopPropagation();
              it.locked = !it.locked;
              saveProject();
              renderLayersTree();
              updateUI();
              showToast(`'${it.name}': ${it.locked ? 'Travado' : 'Desbloqueado'}`);
            });

            furnItem.querySelector('.btn-item-eye').addEventListener('click', (e) => {
              e.stopPropagation();
              it.visible = (it.visible === false);
              checkCollisions();
              saveProject();
              renderLayersTree();
              updateUI();
            });

            furnitureList.appendChild(furnItem);
          });
        }

        furnitureNode.appendChild(furnitureList);
      }

      roomChildren.appendChild(furnitureNode);
      roomNode.appendChild(roomChildren);
    }

    treeContainer.appendChild(roomNode);
  });
}

function renderInspector() {
  const container = document.getElementById('inspectorContainer');
  const room = getCurrentRoom();

  // CASE 1: FURNITURE SELECTED
  if (selectedType === 'furniture' && selectedId) {
    const item = room.items.find(it => it.id === selectedId);
    if (!item) {
      selectedType = null;
      selectedId = null;
      renderInspector();
      return;
    }

    container.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between pb-1 border-b border-slate-200">
          <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <span class="w-3 h-3 rounded-full" style="background-color: ${esc(item.color)}"></span>
            Móvel selecionado
          </span>
          <button id="btnDeleteSelectedFurn" class="text-rose-600 hover:text-rose-700 p-1 rounded-lg transition" title="Excluir Móvel">
            ${SVG_ICONS.trash}
          </button>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Nome</label>
          <input type="text" id="editFurnName" value="${esc(item.name)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600">
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Largura (m)</label>
            <input type="number" id="editFurnW" step="0.05" min="0.2" max="6.0" value="${item.w.toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Comprimento (m)</label>
            <input type="number" id="editFurnH" step="0.05" min="0.2" max="6.0" value="${item.h.toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1" for="editFurnX">Posição X (m)</label>
            <input type="number" id="editFurnX" step="0.05" min="0" value="${item.x.toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1" for="editFurnY">Posição Y (m)</label>
            <input type="number" id="editFurnY" step="0.05" min="0" value="${item.y.toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
        </div>
        <p class="text-[10px] text-slate-400 leading-snug">Setas movem 5 cm · Shift+setas 50 cm · Alt+setas 1 cm · Ctrl+D duplica · Ctrl+Z desfaz</p>

        <div class="flex items-center justify-between pt-1">
          <div class="flex items-center gap-1.5">
            <input type="color" id="editFurnColor" value="${esc(item.color)}" class="w-7 h-7 rounded-lg cursor-pointer border-0 p-0">
            <span class="text-[11px] text-slate-500 font-medium">Cor</span>
          </div>
          <button id="btnRotateFurnInspector" class="bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs px-3 py-1.5 rounded-md transition flex items-center gap-1.5">
            ${SVG_ICONS.rotate}
            <span>Girar 90°</span>
          </button>
        </div>
      </div>
    `;

    const bindPos = (id, axis) => {
      document.getElementById(id).addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        if (!Number.isFinite(v)) return;
        const b = getItemBounds(item);
        const max = axis === 'x' ? room.width - b.effW : room.height - b.effH;
        item[axis] = Math.max(0, Math.min(max, v));
        checkCollisions();
        saveProject();
      });
    };
    bindPos('editFurnX', 'x');
    bindPos('editFurnY', 'y');

    document.getElementById('editFurnName').addEventListener('input', (e) => {
      item.name = e.target.value;
      saveProject();
      renderLayersTree();
    });

    document.getElementById('editFurnW').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0.2) {
        item.w = val;
        checkCollisions();
        saveProject();
        renderLayersTree();
      }
    });

    document.getElementById('editFurnH').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0.2) {
        item.h = val;
        checkCollisions();
        saveProject();
        renderLayersTree();
      }
    });

    document.getElementById('editFurnColor').addEventListener('input', (e) => {
      item.color = e.target.value;
      saveProject();
      renderLayersTree();
    });

    document.getElementById('btnRotateFurnInspector').addEventListener('click', rotateSelectedItem);
    document.getElementById('btnDeleteSelectedFurn').addEventListener('click', () => {
      room.items = room.items.filter(it => it.id !== item.id);
      selectedType = null;
      selectedId = null;
      checkCollisions();
      saveProject();
      renderLayersTree();
      updateUI();
      showToast(`'${item.name}' excluído.`);
    });
    return;
  }

  // CASE 2: DOOR SELECTED
  if (selectedType === 'door') {
    const door = room.door;
    container.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between pb-1 border-b border-slate-200">
          <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5 text-indigo-700">
            ${SVG_ICONS.door}
            Porta de Entrada
          </span>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Parede de Instalação</label>
          <select id="editDoorWall" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600 bg-white">
            <option value="right" ${door.wall === 'right' ? 'selected' : ''}>Parede Direita</option>
            <option value="left" ${door.wall === 'left' ? 'selected' : ''}>Parede Esquerda</option>
            <option value="top" ${door.wall === 'top' ? 'selected' : ''}>Parede Superior (Cima)</option>
            <option value="bottom" ${door.wall === 'bottom' ? 'selected' : ''}>Parede Inferior (Baixo)</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Largura do Vão (m)</label>
            <input type="number" id="editDoorW" step="0.05" min="0.6" max="1.5" value="${(door.width || 0.8).toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Posição na Parede (m)</label>
            <input type="number" id="editDoorPos" step="0.05" min="0.05" max="10.0" value="${(door.pos || 0.2).toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
        </div>
        <p class="text-[10px] text-slate-400">Dica: Você também pode arrastar a porta diretamente no mapa.</p>
      </div>
    `;

    document.getElementById('editDoorWall').addEventListener('change', (e) => {
      door.wall = e.target.value;
      saveProject();
      renderLayersTree();
    });

    document.getElementById('editDoorW').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0.4) {
        door.width = val;
        saveProject();
        renderLayersTree();
      }
    });

    document.getElementById('editDoorPos').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0) {
        door.pos = val;
        saveProject();
        renderLayersTree();
      }
    });
    return;
  }

  // CASE 3: WINDOW SELECTED
  if (selectedType === 'window' && selectedId) {
    const win = room.windows.find(w => w.id === selectedId);
    if (!win) {
      selectedType = null;
      selectedId = null;
      renderInspector();
      return;
    }

    container.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between pb-1 border-b border-slate-200">
          <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5 text-sky-600">
            ${SVG_ICONS.window}
            Editar Janela
          </span>
          <button id="btnDeleteSelectedWin" class="text-rose-600 hover:text-rose-700 p-1 rounded-lg transition" title="Excluir Janela">
            ${SVG_ICONS.trash}
          </button>
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Parede de Instalação</label>
          <select id="editWinWall" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600 bg-white">
            <option value="right" ${win.wall === 'right' ? 'selected' : ''}>Parede Direita</option>
            <option value="left" ${win.wall === 'left' ? 'selected' : ''}>Parede Esquerda</option>
            <option value="top" ${win.wall === 'top' ? 'selected' : ''}>Parede Superior (Cima)</option>
            <option value="bottom" ${win.wall === 'bottom' ? 'selected' : ''}>Parede Inferior (Baixo)</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Largura (m)</label>
            <input type="number" id="editWinW" step="0.05" min="0.4" max="3.0" value="${(win.width || 1.2).toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Posição na Parede (m)</label>
            <input type="number" id="editWinPos" step="0.05" min="0.05" max="10.0" value="${(win.pos || 0.5).toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
        </div>
        <p class="text-[10px] text-slate-400">Dica: Você também pode arrastar a janela diretamente no mapa.</p>
      </div>
    `;

    document.getElementById('editWinWall').addEventListener('change', (e) => {
      win.wall = e.target.value;
      saveProject();
      renderLayersTree();
    });

    document.getElementById('editWinW').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0.3) {
        win.width = val;
        saveProject();
        renderLayersTree();
      }
    });

    document.getElementById('editWinPos').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 0) {
        win.pos = val;
        saveProject();
        renderLayersTree();
      }
    });

    document.getElementById('btnDeleteSelectedWin').addEventListener('click', () => {
      room.windows = room.windows.filter(w => w.id !== win.id);
      selectedType = null;
      selectedId = null;
      saveProject();
      renderLayersTree();
      updateUI();
      showToast('Janela excluída.');
    });
    return;
  }

  // CASE 4: ROOM SELECTED
  if (selectedType === 'room') {
    container.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between pb-1 border-b border-slate-200">
          <span class="text-xs font-bold text-slate-800 flex items-center gap-1.5 text-purple-700">
            ${SVG_ICONS.room}
            Dimensões do Cômodo
          </span>
          ${projectRooms.length > 1 ? `
            <button id="btnDeleteRoom" class="text-rose-600 hover:text-rose-700 p-1 rounded-lg transition" title="Excluir Cômodo">
              ${SVG_ICONS.trash}
            </button>
          ` : ''}
        </div>

        <div>
          <label class="block text-[11px] font-semibold text-slate-600 mb-1">Nome do Cômodo</label>
          <input type="text" id="editRoomName" value="${esc(room.name)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-600">
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Largura X (m)</label>
            <input type="number" id="editRoomW" step="0.1" min="2.0" max="15.0" value="${room.width.toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Comprimento Y (m)</label>
            <input type="number" id="editRoomH" step="0.1" min="2.0" max="15.0" value="${room.height.toFixed(2)}" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-600">
          </div>
        </div>
      </div>
    `;

    document.getElementById('editRoomName').addEventListener('input', (e) => {
      room.name = e.target.value;
      saveProject();
      renderLayersTree();
      renderRoomPills();
      updateTopSummary();
    });

    document.getElementById('editRoomW').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 2.0 && val <= 15.0) {
        room.width = val;
        saveProject();
        renderLayersTree();
        resizeCanvas();
        updateTopSummary();
      }
    });

    document.getElementById('editRoomH').addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      if (!isNaN(val) && val >= 2.0 && val <= 15.0) {
        room.height = val;
        saveProject();
        renderLayersTree();
        resizeCanvas();
        updateTopSummary();
      }
    });

    const deleteRoomBtn = document.getElementById('btnDeleteRoom');
    if (deleteRoomBtn) {
      deleteRoomBtn.addEventListener('click', () => {
        if (projectRooms.length <= 1) return;
        projectRooms = projectRooms.filter(r => r.id !== room.id);
        currentRoomId = projectRooms[0].id;
        selectedType = null;
        selectedId = null;
        saveProject();
        resizeCanvas();
        renderRoomPills();
        renderLayersTree();
        updateUI();
        showToast('Cômodo excluído.');
      });
    }
    return;
  }

  // CASE 5: NOTHING SELECTED
  container.innerHTML = `
    <div class="text-center py-2 text-slate-400">
      <svg class="w-6 h-6 mx-auto mb-1 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"/></svg>
      <p class="text-xs font-medium text-slate-600">Nenhum item selecionado</p>
      <p class="text-[11px] text-slate-400 mt-0.5">Clique em um móvel, porta, janela ou cômodo para editar.</p>
    </div>
  `;
}

function syncInspectorValues() {
  if (selectedType === 'furniture' && selectedId) {
    const room = getCurrentRoom();
    const item = room.items.find(it => it.id === selectedId);
    if (item) {
      const wInput = document.getElementById('editFurnW');
      const hInput = document.getElementById('editFurnH');
      const xInput = document.getElementById('editFurnX');
      const yInput = document.getElementById('editFurnY');
      const active = document.activeElement;
      if (wInput && active !== wInput) wInput.value = item.w.toFixed(2);
      if (hInput && active !== hInput) hInput.value = item.h.toFixed(2);
      if (xInput && active !== xInput) xInput.value = item.x.toFixed(2);
      if (yInput && active !== yInput) yInput.value = item.y.toFixed(2);
    }
  } else if (selectedType === 'door') {
    const room = getCurrentRoom();
    const door = room.door;
    if (door) {
      const wallSelect = document.getElementById('editDoorWall');
      const posInput = document.getElementById('editDoorPos');
      if (wallSelect) wallSelect.value = door.wall;
      if (posInput) posInput.value = door.pos.toFixed(2);
    }
  } else if (selectedType === 'window' && selectedId) {
    const room = getCurrentRoom();
    const win = room.windows ? room.windows.find(w => w.id === selectedId) : null;
    if (win) {
      const wallSelect = document.getElementById('editWinWall');
      const posInput = document.getElementById('editWinPos');
      if (wallSelect) wallSelect.value = win.wall;
      if (posInput) posInput.value = win.pos.toFixed(2);
    }
  }
}

function renderRoomPills() {
  const container = document.getElementById('roomPillsContainer');
  container.innerHTML = '';

  projectRooms.forEach((r) => {
    const isActive = (r.id === currentRoomId);
    const pill = document.createElement('button');
    pill.className = `text-xs px-3 py-1.5 rounded-md transition flex items-center gap-1.5 shrink-0 active:scale-95 ${
      isActive
        ? 'bg-marker-400 text-cobalt-950 font-semibold shadow-sm'
        : 'text-cobalt-100 font-medium hover:bg-white/10'
    }`;
    pill.setAttribute('aria-pressed', String(isActive));

    pill.innerHTML = `
      <span>${SVG_ICONS.room}</span>
      <span>${esc(r.name)}</span>
      <span class="text-[10px] ${isActive ? 'text-cobalt-900/70' : 'text-cobalt-300'} font-mono">${br(r.width, 1)} × ${br(r.height, 1)} m</span>
    `;

    pill.addEventListener('click', () => {
      if (currentRoomId !== r.id) {
        currentRoomId = r.id;
        selectedType = 'room';
        selectedId = r.id;
        persist();
        resizeCanvas();
        renderRoomPills();
        renderLayersTree();
        updateUI();
      }
    });

    container.appendChild(pill);
  });
}

function updateTopSummary() {
  const room = getCurrentRoom();
  const area = br(room.width * room.height, 1);
  document.getElementById('topRoomSummary').textContent = `${room.name} · ${br(room.width)} × ${br(room.height)} m · ${area} m² · ${room.items.length} móveis`;
}

function updateUI() {
  updateTopSummary();
  renderLayersTree();
  renderInspector();
}

// CREATE ITEM MODAL
document.getElementById('btnCreateItem').addEventListener('click', () => {
  document.getElementById('modalCreateItem').classList.remove('hidden');
});
document.getElementById('btnCloseModalCreate').addEventListener('click', () => {
  document.getElementById('modalCreateItem').classList.add('hidden');
});
document.getElementById('btnCancelCreateItem').addEventListener('click', () => {
  document.getElementById('modalCreateItem').classList.add('hidden');
});

document.querySelectorAll('.preset-color').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('inputNewColor').value = btn.dataset.color;
  });
});

document.getElementById('btnConfirmCreateItem').addEventListener('click', () => {
  const name = document.getElementById('inputNewName').value.trim() || 'Novo Móvel';
  const w = parseFloat(document.getElementById('inputNewW').value) || 1.0;
  const h = parseFloat(document.getElementById('inputNewH').value) || 1.0;
  const color = document.getElementById('inputNewColor').value || '#9a7fe0';

  const room = getCurrentRoom();
  const newItem = {
    id: 'item_' + Date.now(),
    name,
    w,
    h,
    x: Math.max(0.1, (room.width - w) / 2),
    y: Math.max(0.1, (room.height - h) / 2),
    rotation: 0,
    color
  };

  room.items.push(newItem);
  selectedType = 'furniture';
  selectedId = newItem.id;

  checkCollisions();
  saveProject();
  document.getElementById('modalCreateItem').classList.add('hidden');
  updateUI();
  showToast(`'${name}' adicionado!`);
});

// CATALOG MODAL
document.getElementById('btnCatalog').addEventListener('click', () => {
  document.getElementById('modalCatalog').classList.remove('hidden');
});
document.getElementById('btnCloseCatalog').addEventListener('click', () => {
  document.getElementById('modalCatalog').classList.add('hidden');
});

document.querySelectorAll('.btn-catalog-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const w = parseFloat(btn.dataset.w);
    const h = parseFloat(btn.dataset.h);
    const color = btn.dataset.color;

    const room = getCurrentRoom();
    const newItem = {
      id: 'item_' + Date.now(),
      name,
      w,
      h,
      x: Math.max(0.1, (room.width - w) / 2),
      y: Math.max(0.1, (room.height - h) / 2),
      rotation: 0,
      color
    };

    room.items.push(newItem);
    selectedType = 'furniture';
    selectedId = newItem.id;

    checkCollisions();
    saveProject();
    document.getElementById('modalCatalog').classList.add('hidden');
    updateUI();
    showToast(`'${name}' inserido.`);
  });
});

// QUICK BUTTONS
document.getElementById('btnQuickRotate').addEventListener('click', rotateSelectedItem);
document.getElementById('btnQuickAddWindow').addEventListener('click', () => {
  const room = getCurrentRoom();
  if (!room.windows) room.windows = [];
  const newWin = {
    id: 'w_' + Date.now(),
    wall: 'top',
    pos: 0.5,
    width: 1.2
  };
  room.windows.push(newWin);
  selectedType = 'window';
  selectedId = newWin.id;
  saveProject();
  updateUI();
  showToast('Nova Janela adicionada na parede superior.');
});

// NEW ROOM
document.getElementById('btnNewRoom').addEventListener('click', () => {
  const roomNumber = projectRooms.length + 1;
  const newRoom = {
    id: 'room_' + Date.now(),
    name: `Cômodo ${roomNumber}`,
    width: 4.0,
    height: 3.5,
    door: { wall: 'bottom', pos: 0.5, width: 0.8 },
    windows: [
      { id: 'w_' + Date.now(), wall: 'top', pos: 1.0, width: 1.4 }
    ],
    items: []
  };

  projectRooms.push(newRoom);
  currentRoomId = newRoom.id;
  selectedType = 'room';
  selectedId = newRoom.id;

  saveProject();
  resizeCanvas();
  renderRoomPills();
  renderLayersTree();
  updateUI();
  showToast(`'${newRoom.name}' criado com sucesso.`);
});

// EXPORTAR, SALVAR E COMPARTILHAR
const exportMenu = document.getElementById('exportMenu');
const btnExport = document.getElementById('btnExportPNG');

function toggleExportMenu(open) {
  const willOpen = open !== undefined ? open : exportMenu.classList.contains('hidden');
  exportMenu.classList.toggle('hidden', !willOpen);
  btnExport.setAttribute('aria-expanded', String(willOpen));
}

btnExport.addEventListener('click', (e) => { e.stopPropagation(); toggleExportMenu(); });
document.addEventListener('click', (e) => {
  if (!exportMenu.contains(e.target)) toggleExportMenu(false);
});

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Desenha a planta numa imagem limpa (sem seleção nem destaque), em 2x, com título e medidas
function renderPlanImage() {
  const room = getCurrentRoom();
  const prev = { selectedType, selectedId, hoverKey, scale, originX, originY };
  selectedType = null; selectedId = null; hoverKey = null;

  const pxPerMeter = 220;
  const margin = 90;
  const headerH = 70;
  const w = Math.round(room.width * pxPerMeter + margin * 2);
  const h = Math.round(room.height * pxPerMeter + margin * 2 + headerH);
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const realCtx = ctx;
  const octx = out.getContext('2d');

  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, w, h);
  octx.fillStyle = '#1c2024';
  octx.font = '600 26px "IBM Plex Sans", sans-serif';
  octx.textBaseline = 'top';
  octx.fillText(room.name, margin, 28);
  octx.fillStyle = '#64748b';
  octx.font = '400 16px "IBM Plex Mono", monospace';
  octx.fillText(`${br(room.width)} × ${br(room.height)} m · ${br(room.width * room.height, 1)} m² · ${room.items.filter(i => i.visible !== false).length} móveis`, margin, 62);

  scale = pxPerMeter;
  originX = margin;
  originY = margin + headerH;
  ctx = octx;
  drawRoom();
  room.items.forEach(it => drawFurniture(it));
  drawRoomDimensions(room, false);
  octx.fillStyle = '#8a929c';
  octx.font = '400 13px "IBM Plex Sans", sans-serif';
  octx.textAlign = 'right';
  octx.textBaseline = 'bottom';
  octx.fillText('Feito no Esquadro · luanrocha55.github.io/planejador-de-comodos', w - margin, h - 24);
  ctx = realCtx;

  selectedType = prev.selectedType; selectedId = prev.selectedId; hoverKey = prev.hoverKey;
  scale = prev.scale; originX = prev.originX; originY = prev.originY;
  return out;
}

document.getElementById('menuExportPNG').addEventListener('click', () => {
  toggleExportMenu(false);
  const room = getCurrentRoom();
  renderPlanImage().toBlob(blob => {
    downloadBlob(blob, `${slugify(room.name)}-planta.png`);
    showToast('Imagem da planta baixada.');
  }, 'image/png');
});

document.getElementById('menuSaveFile').addEventListener('click', () => {
  toggleExportMenu(false);
  const data = { app: 'planejador-de-comodos', version: 1, savedAt: new Date().toISOString(), current: currentRoomId, rooms: cleanRooms(projectRooms) };
  downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'meu-projeto.planta.json');
  showToast('Projeto salvo em arquivo.');
});

const fileInput = document.getElementById('inputOpenFile');
document.getElementById('menuOpenFile').addEventListener('click', () => {
  toggleExportMenu(false);
  fileInput.value = '';
  fileInput.click();
});
fileInput.addEventListener('change', async () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;
  try {
    const parsed = validateProject(JSON.parse(await file.text()));
    projectRooms = parsed.rooms;
    currentRoomId = parsed.current && parsed.rooms.find(r => r.id === parsed.current) ? parsed.current : parsed.rooms[0].id;
    selectedType = null; selectedId = null;
    saveProject();
    checkCollisions();
    resizeCanvas();
    renderRoomPills();
    updateUI();
    showToast(`Projeto aberto: ${parsed.rooms.length} cômodo(s).`);
  } catch (err) {
    showToast('Arquivo inválido. Use um .json salvo pelo planejador.');
  }
});

document.getElementById('menuShareLink').addEventListener('click', async () => {
  toggleExportMenu(false);
  const url = `${location.origin}${location.pathname}#p=${encodeProject({ current: currentRoomId, rooms: cleanRooms(projectRooms) })}`;
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: 'Minha planta', url });
      return;
    }
    await navigator.clipboard.writeText(url);
    showToast('Link copiado. Quem abrir vê uma cópia desta planta.');
  } catch (err) {
    window.prompt('Copie o link da planta:', url);
  }
});

// TELAS MENORES
function setPanelOpen(open) {
  document.body.classList.toggle('panel-open', open);
  document.getElementById('panelScrim').hidden = !(open && NARROW.matches);
  document.getElementById('btnTogglePanel').setAttribute('aria-expanded', String(open));
  updateMeasuresButton();
}
// No tablet o painel fica fechado; com um móvel selecionado, um botão leva às medidas
function updateMeasuresButton() {
  const show = NARROW.matches && !PHONE.matches && !!getSelectedItem() && !document.body.classList.contains('panel-open');
  document.getElementById('btnEditMeasures').classList.toggle('is-visible', show);
}
const renderInspectorBase = renderInspector;
renderInspector = function () { renderInspectorBase(); updateMeasuresButton(); };

document.getElementById('btnTogglePanel').addEventListener('click', () => setPanelOpen(!document.body.classList.contains('panel-open')));
document.getElementById('btnClosePanel').addEventListener('click', () => setPanelOpen(false));
document.getElementById('panelScrim').addEventListener('click', () => setPanelOpen(false));
document.getElementById('btnEditMeasures').addEventListener('click', () => setPanelOpen(true));

function applyScreenMode() {
  // No celular o gesto de pinça amplia a planta; no resto, o toque arrasta os móveis
  canvas.style.touchAction = PHONE.matches ? 'pinch-zoom' : 'none';
  document.getElementById('canvasStatusText').textContent = COARSE.matches
    ? 'Toque para selecionar e arraste o móvel.'
    : 'Clique para selecionar e arraste. Setas movem o item selecionado.';
  if (PHONE.matches) { selectedType = null; selectedId = null; }
  setPanelOpen(false);
  resizeCanvas();
}
[PHONE, NARROW, COARSE].forEach(mq => mq.addEventListener('change', applyScreenMode));

document.getElementById('btnPhoneShare').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}#p=${encodeProject({ current: currentRoomId, rooms: cleanRooms(projectRooms) })}`;
  try {
    if (navigator.share) { await navigator.share({ title: 'Esquadro', text: 'Abrir no computador ou tablet', url }); return; }
    await navigator.clipboard.writeText(url);
    showToast('Link copiado. Abra no computador para editar.');
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    window.prompt('Copie o link:', url);
  }
});

// ATALHOS DE TECLADO
let nudgePending = false;
window.addEventListener('keydown', (e) => {
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  const mod = e.ctrlKey || e.metaKey;

  if (mod && (e.key === 'z' || e.key === 'Z')) {
    e.preventDefault();
    if (e.shiftKey) redo(); else undo();
    return;
  }
  if (mod && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); redo(); return; }
  if (mod && (e.key === 'd' || e.key === 'D')) { e.preventDefault(); duplicateSelectedItem(); return; }
  if (mod) return;

  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (arrows[e.key]) {
    if (!selectedType || selectedType === 'room') return;
    e.preventDefault();
    const step = e.shiftKey ? 0.5 : (e.altKey ? 0.01 : 0.05); // 5 cm; Shift 50 cm; Alt 1 cm
    const [ax, ay] = arrows[e.key];
    if (nudgeSelection(ax * step, ay * step)) nudgePending = true;
    return;
  }

  if (e.key === 'Escape') {
    toggleExportMenu(false);
    if (selectedType) { selectedType = null; selectedId = null; updateUI(); }
    return;
  }

  if (e.key === 'r' || e.key === 'R') {
    rotateSelectedItem();
  }

  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    deleteSelection();
  }
});

// Cada sequência de setas vira um único passo no desfazer
window.addEventListener('keyup', (e) => {
  if (nudgePending && e.key.startsWith('Arrow')) {
    nudgePending = false;
    saveProject();
    renderInspector();
  }
});

function deleteSelection() {
  const room = getCurrentRoom();
  if (selectedType === 'furniture' && selectedId) {
    const item = getSelectedItem();
    if (item && item.locked) { showToast(`'${item.name}' está travado.`); return; }
    room.items = room.items.filter(it => it.id !== selectedId);
    selectedType = null;
    selectedId = null;
    checkCollisions();
    saveProject();
    updateUI();
    showToast('Móvel excluído. Ctrl+Z desfaz.');
  } else if (selectedType === 'window' && selectedId) {
    room.windows = room.windows.filter(w => w.id !== selectedId);
    selectedType = null;
    selectedId = null;
    saveProject();
    updateUI();
    showToast('Janela excluída. Ctrl+Z desfaz.');
  }
}

function duplicateSelectedItem() {
  const item = getSelectedItem();
  if (!item) return;
  const room = getCurrentRoom();
  const b = getItemBounds(item);
  const copy = { ...item, id: 'item_' + Date.now(), name: item.name + ' (cópia)', locked: false, collision: false };
  copy.x = Math.min(room.width - b.effW, item.x + 0.2);
  copy.y = Math.min(room.height - b.effH, item.y + 0.2);
  room.items.push(copy);
  selectedId = copy.id;
  checkCollisions();
  saveProject();
  updateUI();
  showToast(`'${copy.name}' criado.`);
}

// MAIN RENDER LOOP
function render() {
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Desenha em pixels CSS; o canvas tem resolução real da tela (nítido em telas com escala)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  drawRoom();

  const room = getCurrentRoom();
  if (room.items && room.items.length > 0) {
    // O selecionado é desenhado por último, para ficar visível sobre os outros
    room.items.forEach(it => { if (!(selectedType === 'furniture' && it.id === selectedId)) drawFurniture(it); });
    const sel = getSelectedItem();
    if (sel) drawFurniture(sel);
  }
  drawRoomDimensions(room);
  const selItem = getSelectedItem();
  if (selItem && selItem.visible !== false && layers.furniture) drawSelectionDimensions(selItem);

  requestAnimationFrame(render);
}

// INITIALIZATION
window.onload = function () {
  loadSavedProject();
  resizeCanvas();
  renderRoomPills();
  renderLayersTree();
  renderInspector();
  updateTopSummary();
  checkCollisions();
  applyScreenMode();

  // Observe container resize
  const observer = new ResizeObserver(() => {
    resizeCanvas();
  });
  observer.observe(document.getElementById('canvasInner'));

  requestAnimationFrame(render);
};
