// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between five screens: title, play, paused,
// season summary and game over.
//
// ?seed=N fixes the weather. ?shot=start|play|harvest|season (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, CROP_ORDER, END_DAY_BUTTON, GRID, SELL_BUTTON, SHOP, VIEW } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE, tileAt, tileCentre } from './world.js';
import { ACTION_ACT, ACTION_CONFIRM, ACTION_END_DAY, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

world.state.best = readBest();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** True when a point is inside a rectangle. */
function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Handle one mouse click: shop rows, sell and end-day buttons, or a farm plot. */
function handleClick(state) {
  const mouse = input.mouse;
  if (state.screen !== SCREEN_PLAY) return;
  // Shop rows: click to buy that seed.
  for (let index = 0; index < CROP_ORDER.length; index += 1) {
    const row = { x: SHOP.x + 10, y: SHOP.rowY + index * SHOP.rowH, w: SHOP.w - 20, h: SHOP.rowH - 8 };
    if (inside(mouse.clickX, mouse.clickY, row)) {
      world.buySeed(CROP_ORDER[index]);
      return;
    }
  }
  if (inside(mouse.clickX, mouse.clickY, SELL_BUTTON)) {
    world.sellAll();
    return;
  }
  if (inside(mouse.clickX, mouse.clickY, END_DAY_BUTTON)) {
    world.endDay();
    return;
  }
  const at = tileAt(mouse.clickX, mouse.clickY);
  if (at !== null) {
    // Clicking a plot walks the farmer there and works it.
    const centre = tileCentre(at.col, at.row);
    state.player.targetX = centre.x;
    state.player.targetY = centre.y + GRID.tile / 2;
    world.actOnTile(at.index);
    return;
  }
  // Anywhere else on the grass: just walk there.
  state.player.targetX = Math.max(24, Math.min(VIEW.width - 24, mouse.clickX));
  state.player.targetY = Math.max(GRID.y, Math.min(VIEW.height - 24, mouse.clickY));
}

/** One frame of play: keys, clicks, walking, and the world's own step. */
function frame(dt, time) {
  const state = world.state;
  const actions = input.actions();
  const picked = input.pickedSeed();
  if (picked !== null) world.selectSeed(picked);

  if (state.screen === SCREEN_TITLE) {
    if (actions.has(ACTION_CONFIRM) || input.mouse.clicked) world.startGame();
  } else if (state.screen === SCREEN_PLAY) {
    if (actions.has(ACTION_PAUSE)) {
      state.screen = SCREEN_PAUSED;
    } else {
      if (actions.has(ACTION_ACT)) world.actOnPlayerTile();
      if (actions.has(ACTION_END_DAY)) world.endDay();
      if (input.mouse.clicked) handleClick(state);
      // Arrow keys / WASD steer the farmer directly; a click sets a target.
      const direction = input.moveDirection();
      if (direction.x !== 0 || direction.y !== 0) {
        state.player.targetX = state.player.x + direction.x * 60;
        state.player.targetY = state.player.y + direction.y * 60;
      }
      world.step(dt);
    }
  } else if (state.screen === SCREEN_PAUSED) {
    if (actions.has(ACTION_PAUSE) || actions.has(ACTION_CONFIRM)) state.screen = SCREEN_PLAY;
  } else if (state.screen === SCREEN_SUMMARY) {
    if (actions.has(ACTION_CONFIRM)) world.continueFromSummary();
  } else if (state.screen === SCREEN_OVER) {
    if (actions.has(ACTION_RESTART)) {
      world.restart();
      saveBest(world.state.best);
    }
  }

  if (state.screen === SCREEN_OVER && state.earned > state.best) {
    state.best = state.earned;
    saveBest(state.best);
  }

  renderer.setMouse(input.mouse);
  renderer.draw(state, state.screen, time);
  status.textContent = `Harvest Hollow: ${state.day} of ${state.seasonIndex + 1}, ${state.coins} coins, ${state.earned} earned.`;
  input.endFrame();
}

if (shot !== null) {
  runShot(shot);
} else {
  let last = performance.now();
  let time = 0;
  function loop(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    time += dt;
    frame(dt, time);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
