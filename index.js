// ----- DRAWING APP FULL FUNCTIONALITY -----
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d');

// Canvas dimensions fixed: 900x550 (from HTML attributes)
const canvasWidth = 900;
const canvasHeight = 550;

// Drawing state
let isDrawing = false;
let currentTool = 'brush';   // 'brush' or 'eraser'
let brushColor = '#1a1a2e';
let brushSize = 5;

// DOM elements
const brushBtn = document.getElementById('brushTool');
const eraserBtn = document.getElementById('eraserTool');
const colorPicker = document.getElementById('colorPicker');
const sizeSlider = document.getElementById('sizeSlider');
const sizeDisplay = document.getElementById('sizeDisplay');
const clearBtn = document.getElementById('clearCanvas');
const saveBtn = document.getElementById('saveDrawing');
const coordInfo = document.getElementById('coordinateInfo');

// Initialize canvas with white background
function initCanvas() {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  ctx.fillStyle = brushColor;
}
initCanvas();

// Update brush size display
sizeSlider.addEventListener('input', (e) => {
  brushSize = parseInt(e.target.value);
  sizeDisplay.textContent = brushSize;
  updateContextConfig();
});

// Color picker
colorPicker.addEventListener('input', (e) => {
  brushColor = e.target.value;
  if (currentTool === 'brush') {
    updateContextConfig();
  }
});

// Switch tools
function setTool(tool) {
  currentTool = tool;
  if (tool === 'brush') {
    brushBtn.classList.add('active');
    eraserBtn.classList.remove('active');
    updateContextConfig();
  } else {
    eraserBtn.classList.add('active');
    brushBtn.classList.remove('active');
    updateContextConfig();
  }
}

brushBtn.addEventListener('click', () => setTool('brush'));
eraserBtn.addEventListener('click', () => setTool('eraser'));

// Configure context based on current tool & settings
function updateContextConfig() {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = brushSize;
  
  if (currentTool === 'brush') {
    ctx.strokeStyle = brushColor;
    ctx.globalCompositeOperation = 'source-over';
  } else {
    // Eraser: draw with white color
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalCompositeOperation = 'source-over';
  }
}

// Get accurate canvas coordinates from mouse/touch events
function getCanvasCoordinates(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  
  let clientX, clientY;
  
  if (e.touches) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }
  
  let canvasX = (clientX - rect.left) * scaleX;
  let canvasY = (clientY - rect.top) * scaleY;
  
  // Clamp to canvas edges
  canvasX = Math.max(0, Math.min(canvas.width, canvasX));
  canvasY = Math.max(0, Math.min(canvas.height, canvasY));
  
  return { x: canvasX, y: canvasY };
}

// Drawing functions
function startDrawing(e) {
  isDrawing = true;
  const pos = getCanvasCoordinates(e);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
  ctx.lineTo(pos.x, pos.y);
  updateContextConfig();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
  e.preventDefault();
}

function draw(e) {
  if (!isDrawing) return;
  const pos = getCanvasCoordinates(e);
  updateContextConfig();
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
  e.preventDefault();
}

function stopDrawing() {
  isDrawing = false;
  ctx.beginPath();
}

// Update coordinate display on hover/move
function updateCoordinateDisplay(e) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0) return;
  
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  
  let clientX, clientY;
  if (e.touches) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }
  
  let canvasX = Math.floor((clientX - rect.left) * scaleX);
  let canvasY = Math.floor((clientY - rect.top) * scaleY);
  
  if (canvasX >= 0 && canvasX <= canvas.width && canvasY >= 0 && canvasY <= canvas.height) {
    coordInfo.textContent = `📍 X: ${canvasX}, Y: ${canvasY}`;
  } else {
    coordInfo.textContent = `📍 Outside canvas area`;
  }
}

// ----- EVENT LISTENERS -----
// Mouse events
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', (e) => {
  draw(e);
  updateCoordinateDisplay(e);
});
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseleave', stopDrawing);
canvas.addEventListener('mousemove', updateCoordinateDisplay);

// Touch events for mobile devices
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  startDrawing(e);
  updateCoordinateDisplay(e);
});
canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  draw(e);
  updateCoordinateDisplay(e);
});
canvas.addEventListener('touchend', stopDrawing);
canvas.addEventListener('touchcancel', stopDrawing);

// Prevent context menu on canvas (right-click)
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// Clear entire canvas
clearBtn.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  updateContextConfig();
});

// Save drawing as PNG image
saveBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'sketch-canvas.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  // Brush: B key
  if (e.key === 'b' || e.key === 'B') {
    setTool('brush');
    e.preventDefault();
  }
  // Eraser: E key
  if (e.key === 'e' || e.key === 'E') {
    setTool('eraser');
    e.preventDefault();
  }
  // Clear: C key
  if (e.key === 'c' || e.key === 'C') {
    if (confirm('Clear entire drawing?')) {
      clearBtn.click();
    }
    e.preventDefault();
  }
  // Save: S key
  if (e.key === 's' || e.key === 'S') {
    saveBtn.click();
    e.preventDefault();
  }
  // Escape: cancel drawing stroke
  if (e.key === 'Escape') {
    stopDrawing();
  }
});

// Initial configuration
updateContextConfig();
setTool('brush');

// Optional: double-tap clear for touch (two-finger tap)
let touchCount = 0;
canvas.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    e.preventDefault();
    if (confirm('Clear canvas? (two-finger gesture)')) {
      clearBtn.click();
    }
  }
}, { passive: false });