// input.js — hands and keys: turns real mouse and keyboard events into
// canvas coordinates and plain callbacks, and knows nothing of the game.

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.move(canvasPoint(canvas, event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.down(canvasPoint(canvas, event));
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    handlers.key(event);
  });
}
