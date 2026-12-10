// Keyboard and mouse input, translated into logical 1280x720 coordinates.
// The game reads this each frame; it never touches the world itself.

/** Keys that move the farmer, by code. */
const MOVE_KEYS = {
  KeyW: { x: 0, y: -1 }, ArrowUp: { x: 0, y: -1 },
  KeyS: { x: 0, y: 1 }, ArrowDown: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 }, ArrowLeft: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 }, ArrowRight: { x: 1, y: 0 },
};

/** Number keys that pick a seed: 1 wheat, 2 carrot, 3 tomato, 4 pumpkin. */
export const SEED_KEYS = { Digit1: 'wheat', Digit2: 'carrot', Digit3: 'tomato', Digit4: 'pumpkin' };

export const ACTION_CONFIRM = 'confirm';
export const ACTION_ACT = 'act';
export const ACTION_PAUSE = 'pause';
export const ACTION_END_DAY = 'end-day';
export const ACTION_RESTART = 'restart';

/** Wire a canvas up and return its live input state. */
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0, inside: false };

  /** Convert a pointer event to logical canvas coordinates. */
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });
  canvas.addEventListener('pointermove', (event) => {
    const at = toLogical(event);
    mouse.x = at.x;
    mouse.y = at.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const at = toLogical(event);
    mouse.x = at.x;
    mouse.y = at.y;
    mouse.clicked = true;
    mouse.clickX = at.x;
    mouse.clickY = at.y;
  });
  canvas.addEventListener('pointerleave', () => {
    mouse.inside = false;
  });

  return {
    keys,
    mouse,
    /** The movement direction held this frame, or {x:0, y:0}. */
    moveDirection() {
      let x = 0;
      let y = 0;
      for (const code of keys) {
        const direction = MOVE_KEYS[code];
        if (direction !== undefined) {
          x += direction.x;
          y += direction.y;
        }
      }
      if (x !== 0 && y !== 0) {
        const length = Math.hypot(x, y);
        x /= length;
        y /= length;
      }
      return { x, y };
    },
    /** True once for each key press, until the game reads it. */
    wasPressed(code) {
      return pressed.has(code);
    },
    /** One-shot actions the game polls each frame, then clears. */
    actions() {
      const found = new Set();
      if (pressed.has('Enter') || pressed.has('Space')) found.add(ACTION_CONFIRM);
      if (pressed.has('Space')) found.add(ACTION_ACT);
      if (pressed.has('KeyP') || pressed.has('Escape')) found.add(ACTION_PAUSE);
      if (pressed.has('KeyE')) found.add(ACTION_END_DAY);
      if (pressed.has('KeyR')) found.add(ACTION_RESTART);
      return found;
    },
    /** The seed a number key just picked, or null. */
    pickedSeed() {
      for (const code of Object.keys(SEED_KEYS)) {
        if (pressed.has(code)) return SEED_KEYS[code];
      }
      return null;
    },
    /** Clear the one-shot presses after the frame reads them. */
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}
