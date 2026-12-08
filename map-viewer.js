// ---------- Settings ----------
const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const ZOOM_STEP = 1.25;
const DOUBLE_CLICK_ZOOM = 2.5;

// ---------- Elements ----------
const openButton = document.querySelector('.map-open');
const viewer = document.getElementById('map-viewer');
const stage = viewer.querySelector('.map-stage');
const viewerImg = viewer.querySelector('.map-viewer-img');

// ---------- State ----------
let scale = 1;
let offsetX = 0;
let offsetY = 0;
let moved = false;
const pointers = new Map();
let pinchStart = null;

const applyTransform = () => {
  viewerImg.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
};

const resetView = () => {
  scale = 1;
  offsetX = 0;
  offsetY = 0;
  applyTransform();
};

// converts screen coordinates to coordinates relative to the stage center
const toCenter = (x, y) => {
  const rect = stage.getBoundingClientRect();
  return [x - rect.left - rect.width / 2, y - rect.top - rect.height / 2];
};

// zooms while keeping the point under (px, py) in place
const zoomAt = (factor, px, py) => {
  const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale * factor));
  const ratio = next / scale;
  offsetX = px - (px - offsetX) * ratio;
  offsetY = py - (py - offsetY) * ratio;
  scale = next;
  if (scale === MIN_ZOOM) {
    offsetX = 0;
    offsetY = 0;
  }
  applyTransform();
};

// ---------- Open and close ----------
const openViewer = () => {
  const thumb = openButton.querySelector('img');
  viewerImg.src = thumb.currentSrc || thumb.src;
  viewerImg.alt = thumb.alt;
  viewer.hidden = false;
  document.body.style.overflow = 'hidden';
  resetView();
};

const closeViewer = () => {
  viewer.hidden = true;
  document.body.style.overflow = '';
  openButton.focus();
};

openButton.addEventListener('click', openViewer);

// ---------- Toolbar buttons ----------
viewer.querySelector('.map-toolbar').addEventListener('click', (event) => {
  const action = event.target.closest('button')?.dataset.zoom;
  if (action === 'in') zoomAt(ZOOM_STEP, 0, 0);
  if (action === 'out') zoomAt(1 / ZOOM_STEP, 0, 0);
  if (action === 'reset') resetView();
  if (action === 'close') closeViewer();
});

// ---------- Mouse wheel and double click ----------
stage.addEventListener('wheel', (event) => {
  event.preventDefault();
  const [px, py] = toCenter(event.clientX, event.clientY);
  zoomAt(event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP, px, py);
}, { passive: false });

stage.addEventListener('dblclick', (event) => {
  if (scale > MIN_ZOOM) {
    resetView();
  } else {
    const [px, py] = toCenter(event.clientX, event.clientY);
    zoomAt(DOUBLE_CLICK_ZOOM, px, py);
  }
});

// ---------- Drag to move, two fingers to pinch ----------
stage.addEventListener('pointerdown', (event) => {
  stage.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  stage.classList.add('dragging');
  moved = false;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchStart = { distance: Math.hypot(a.x - b.x, a.y - b.y), scale };
  }
});

stage.addEventListener('pointermove', (event) => {
  if (!pointers.has(event.pointerId)) return;
  const previous = pointers.get(event.pointerId);
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (pointers.size === 2 && pinchStart) {
    const [a, b] = [...pointers.values()];
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    const [px, py] = toCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
    zoomAt((pinchStart.scale * distance / pinchStart.distance) / scale, px, py);
    moved = true;
  } else if (pointers.size === 1 && scale > MIN_ZOOM) {
    offsetX += event.clientX - previous.x;
    offsetY += event.clientY - previous.y;
    moved = true;
    applyTransform();
  }
});

const endPointer = (event) => {
  pointers.delete(event.pointerId);
  pinchStart = null;
  if (pointers.size === 0) stage.classList.remove('dragging');
};
stage.addEventListener('pointerup', endPointer);
stage.addEventListener('pointercancel', endPointer);

// ---------- Close with the dark background or the keyboard ----------
stage.addEventListener('click', (event) => {
  if (event.target === stage && !moved) closeViewer();
});

document.addEventListener('keydown', (event) => {
  if (viewer.hidden) return;
  if (event.key === 'Escape') closeViewer();
  if (event.key === '+' || event.key === '=') zoomAt(ZOOM_STEP, 0, 0);
  if (event.key === '-') zoomAt(1 / ZOOM_STEP, 0, 0);
  if (event.key === '0') resetView();
});