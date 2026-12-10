// Harvest Hollow's farm: the grid of plots, the crops growing on it, the farmer,
// the seed and harvest inventory, the coins, and the day-and-season calendar.
// Everything a screenshot shows comes from this state, and every rule the
// player learns lives here: till, plant, water, harvest, buy, sell, end day.

import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GRID, PLAYER, SEASONS, START_COINS,
  TILE_GRASS, TILE_TILLED,
} from './config.js';

/** The four screens the game moves between. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_SUMMARY = 'summary';
export const SCREEN_OVER = 'over';

/** What the farmer is holding, so the renderer draws the right tool. */
export const TOOL_HOE = 'hoe';
export const TOOL_CAN = 'can';
export const TOOL_BASKET = 'basket';

/** A fresh plot: untilled grass with nothing planted. */
function freshTile() {
  return { tilled: false, crop: null };
}

/** A fresh crop of `type`, just planted: no growth yet, not watered today. */
function freshCrop(type) {
  return { type, progress: 0, watered: false };
}

/** The visible growth stage of a crop: 0 seed, 1 sprout, 2 growing, 3 ready. */
export function cropStage(crop) {
  if (crop.progress >= 1) return 3;
  if (crop.progress >= 0.66) return 2;
  if (crop.progress >= 0.33) return 1;
  return 0;
}

/** True when a crop is fully grown and can be harvested. */
export function cropReady(crop) {
  return crop.progress >= 1;
}

/** The tile index of a grid position, or -1 when it is off the farm. */
export function tileIndex(col, row) {
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return -1;
  return row * GRID.cols + col;
}

/** The grid position of a point in logical pixels, or null when off the farm. */
export function tileAt(x, y) {
  const col = Math.floor((x - GRID.x) / (GRID.tile + GRID.gap));
  const row = Math.floor((y - GRID.y) / (GRID.tile + GRID.gap));
  if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
  const localX = x - GRID.x - col * (GRID.tile + GRID.gap);
  const localY = y - GRID.y - row * (GRID.tile + GRID.gap);
  if (localX > GRID.tile || localY > GRID.tile) return null;
  return { col, row, index: row * GRID.cols + col };
}

/** The centre of a tile, in logical pixels. */
export function tileCentre(col, row) {
  return {
    x: GRID.x + col * (GRID.tile + GRID.gap) + GRID.tile / 2,
    y: GRID.y + row * (GRID.tile + GRID.gap) + GRID.tile / 2,
  };
}

/** The total sell value of everything in the harvest basket. */
export function harvestValue(state) {
  let total = 0;
  for (const key of CROP_ORDER) total += state.harvest[key] * CROPS[key].sellPrice;
  return total;
}

/** How many seeds of every kind the player holds. */
export function seedCount(state) {
  let total = 0;
  for (const key of CROP_ORDER) total += state.seeds[key];
  return total;
}

/** A brand-new year: Day 1 of Spring, a pocket of coins and a few starter seeds. */
export function createWorld(random) {
  const tiles = [];
  for (let index = 0; index < GRID.cols * GRID.rows; index += 1) tiles.push(freshTile());
  const centre = tileCentre(4, 2);
  const state = {
    screen: SCREEN_TITLE,
    random,
    day: 1,
    seasonIndex: 0,
    coins: START_COINS,
    earned: 0,
    seeds: { wheat: 3, carrot: 2, tomato: 0, pumpkin: 0 },
    harvest: { wheat: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    selected: 'wheat',
    tiles,
    player: {
      x: centre.x, y: centre.y + GRID.tile, targetX: centre.x, targetY: centre.y + GRID.tile,
      facing: 1, tool: TOOL_HOE, walkPhase: 0, moving: false,
    },
    weather: 'sunny',
    message: '',
    messageTimer: 0,
    seasonEarned: 0,
    seasonHarvested: 0,
    yearHarvested: 0,
    summary: null,
    best: 0,
  };
  return {
    state,
    reset,
    startGame,
    actOnTile,
    actOnPlayerTile,
    selectSeed,
    buySeed,
    sellAll,
    endDay,
    continueFromSummary,
    restart,
    step,
  };

  /** Back to the title screen with a fresh farm. */
  function reset() {
    const fresh = createWorld(random).state;
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
  }

  /** Leave the title screen and start Day 1 of Spring. */
  function startGame() {
    state.screen = SCREEN_PLAY;
    say('Till a plot, plant a seed, water it — then End Day to grow it!');
  }

  /** A short-lived hint line above the inventory bar. */
  function say(text) {
    state.message = text;
    state.messageTimer = 4;
  }

  /** The one verb on a plot: till grass, plant on tilled soil, water a thirsty
   *  crop, or harvest a ready one. Returns true when something happened. */
  function actOnTile(index) {
    if (state.screen !== SCREEN_PLAY || index < 0 || index >= state.tiles.length) return false;
    const tile = state.tiles[index];
    const player = state.player;
    if (!tile.tilled) {
      tile.tilled = true;
      player.tool = TOOL_HOE;
      say('Plot tilled — plant a seed on it!');
      return true;
    }
    if (tile.crop === null) {
      const type = state.selected;
      if (state.seeds[type] <= 0) {
        say(`No ${CROPS[type].name} seeds left — buy more in the shop!`);
        return false;
      }
      state.seeds[type] -= 1;
      tile.crop = freshCrop(type);
      player.tool = TOOL_HOE;
      say(`${CROPS[type].name} planted. Water it so it grows!`);
      return true;
    }
    const crop = tile.crop;
    if (!cropReady(crop)) {
      if (crop.watered) {
        say('Already watered today — End Day to grow it.');
        return false;
      }
      crop.watered = true;
      player.tool = TOOL_CAN;
      say('Watered! It will grow when the day ends.');
      return true;
    }
    state.harvest[crop.type] += 1;
    state.yearHarvested += 1;
    state.seasonHarvested += 1;
    tile.crop = null;
    player.tool = TOOL_BASKET;
    say(`${CROPS[crop.type].name} harvested! Sell it in the shop panel.`);
    return true;
  }

  /** Act on the plot the farmer is standing on. */
  function actOnPlayerTile() {
    const at = tileAt(state.player.x, state.player.y);
    if (at === null) {
      say('Walk onto a plot first — or click a plot directly.');
      return false;
    }
    return actOnTile(at.index);
  }

  /** Pick which seed the next planting uses. */
  function selectSeed(type) {
    if (CROPS[type] === undefined) return;
    state.selected = type;
  }

  /** Buy one seed of a kind, when the coins cover it. */
  function buySeed(type) {
    if (state.screen !== SCREEN_PLAY) return false;
    const crop = CROPS[type];
    if (crop === undefined) return false;
    if (state.coins < crop.seedPrice) {
      say(`Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`);
      return false;
    }
    state.coins -= crop.seedPrice;
    state.seeds[type] += 1;
    state.selected = type;
    say(`Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`);
    return true;
  }

  /** Sell the whole harvest basket at once. */
  function sellAll() {
    if (state.screen !== SCREEN_PLAY) return false;
    const value = harvestValue(state);
    if (value <= 0) {
      say('Nothing to sell yet — harvest a ripe crop first!');
      return false;
    }
    for (const key of CROP_ORDER) state.harvest[key] = 0;
    state.coins += value;
    state.earned += value;
    state.seasonEarned += value;
    say(`Sold the harvest for ${value} coins!`);
    return true;
  }

  /** Grow every watered crop, then turn the calendar: a new day, a new season
   *  after Day 7, and the year's end after Winter. */
  function endDay() {
    if (state.screen !== SCREEN_PLAY) return false;
    for (const tile of state.tiles) {
      const crop = tile.crop;
      if (crop === null) continue;
      if (crop.watered) {
        crop.progress = Math.min(1, crop.progress + 1 / CROPS[crop.type].growDays);
        crop.watered = false;
      }
    }
    state.weather = random.pick(['sunny', 'sunny', 'sunny', 'cloudy', 'breezy']);
    state.day += 1;
    if (state.day > DAYS_PER_SEASON) {
      state.day = 1;
      state.summary = {
        season: SEASONS[state.seasonIndex],
        earned: state.seasonEarned,
        harvested: state.seasonHarvested,
        coins: state.coins,
        last: state.seasonIndex === SEASONS.length - 1,
      };
      state.seasonEarned = 0;
      state.seasonHarvested = 0;
      state.seasonIndex += 1;
      state.screen = state.summary.last ? SCREEN_OVER : SCREEN_SUMMARY;
      if (state.summary.last && state.earned > state.best) state.best = state.earned;
    } else {
      say(state.weather === 'cloudy'
        ? `Day ${state.day} of ${SEASONS[state.seasonIndex]} — a cloudy morning.`
        : `Day ${state.day} of ${SEASONS[state.seasonIndex]} — the sun is up!`);
    }
    return true;
  }

  /** From a season summary, start the next season. */
  function continueFromSummary() {
    if (state.screen === SCREEN_SUMMARY) state.screen = SCREEN_PLAY;
  }

  /** A fresh year after the final summary, keeping the best score. */
  function restart() {
    const best = Math.max(state.best, state.earned);
    reset();
    state.best = best;
    state.screen = SCREEN_PLAY;
  }

  /** Advance the clock: the farmer walks toward a click target, the hint fades. */
  function step(dt) {
    if (state.messageTimer > 0) {
      state.messageTimer -= dt;
      if (state.messageTimer <= 0) state.message = '';
    }
    const player = state.player;
    const dx = player.targetX - player.x;
    const dy = player.targetY - player.y;
    const distance = Math.hypot(dx, dy);
    player.moving = distance > 4;
    if (player.moving) {
      const speed = PLAYER.speed * dt;
      const ratio = Math.min(1, speed / distance);
      player.x += dx * ratio;
      player.y += dy * ratio;
      player.walkPhase += dt * 10;
      if (Math.abs(dx) > 6) player.facing = dx > 0 ? 1 : -1;
    } else {
      player.walkPhase = 0;
    }
  }
}

/** The season name for a state. */
export function seasonName(state) {
  return SEASONS[Math.min(state.seasonIndex, SEASONS.length - 1)];
}

/** The day label the HUD shows, e.g. "Day 3 · Summer". */
export function dayLabel(state) {
  return `Day ${state.day} · ${seasonName(state)}`;
}
