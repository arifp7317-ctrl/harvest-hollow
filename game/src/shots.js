// The screenshot scenes behind ?shot=start|play|harvest|season. Each one sets
// the farm up directly — tilling, planting and watering by hand, not by chance —
// so the same scene always paints the same frame, and the frame is what a real
// game of Harvest Hollow looks like at that moment.

import { CROPS, CROP_ORDER, GRID } from './config.js';
import {
  SCREEN_OVER, SCREEN_PLAY, SCREEN_SUMMARY, SCREEN_TITLE, TOOL_BASKET, TOOL_CAN,
} from './world.js';

/** Till a plot and plant a crop at a given growth, in one step. */
function plantAt(world, col, row, type, progress, watered) {
  const index = row * GRID.cols + col;
  const tile = world.state.tiles[index];
  tile.tilled = true;
  tile.crop = { type, progress, watered };
}

/** Fill a rectangle of the farm with a repeating crop pattern. */
function plantBlock(world, col0, row0, cols, rows, pattern) {
  let step = 0;
  for (let row = row0; row < row0 + rows; row += 1) {
    for (let col = col0; col < col0 + cols; col += 1) {
      const [type, progress, watered] = pattern[step % pattern.length];
      plantAt(world, col, row, type, progress, watered);
      step += 1;
    }
  }
}

/**
 * Set `world` to the named scene (start, play, harvest or season; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;

  if (name !== 'play' && name !== 'harvest' && name !== 'season') {
    // Title screen over a fresh Spring farm: a few tilled plots and sprouts.
    plantAt(world, 2, 2, 'wheat', 0.15, true);
    plantAt(world, 3, 2, 'wheat', 0.15, true);
    plantAt(world, 4, 2, 'carrot', 0.1, false);
    plantAt(world, 5, 2, 'carrot', 0.1, false);
    state.tiles[2 * GRID.cols + 6].tilled = true;
    state.tiles[2 * GRID.cols + 7].tilled = true;
    state.player.x = 430;
    state.player.y = 380;
    state.player.targetX = 430;
    state.player.targetY = 380;
    state.player.tool = TOOL_CAN;
    state.message = 'Till a plot, plant a seed, water it — then End Day to grow it!';
    state.messageTimer = 99;
    return { screen: SCREEN_TITLE, time: 12 };
  }

  if (name === 'play') {
    // Mid-game, Day 3 of Summer: crops at every stage, the farmer mid-field
    // with his watering can, a half-full basket and coins in the pocket.
    state.screen = SCREEN_PLAY;
    state.day = 3;
    state.seasonIndex = 1;
    state.coins = 148;
    state.earned = 126;
    state.seeds = { wheat: 4, carrot: 3, tomato: 2, pumpkin: 1 };
    state.harvest = { wheat: 5, carrot: 3, tomato: 1, pumpkin: 0 };
    state.selected = 'tomato';
    plantBlock(world, 1, 1, 8, 3, [
      ['wheat', 1, false], ['wheat', 0.7, true], ['carrot', 0.4, true],
      ['tomato', 0.2, false], ['pumpkin', 0.5, true], ['carrot', 1, false],
      ['wheat', 0.2, true], ['tomato', 0.8, true],
    ]);
    plantAt(world, 2, 4, 'pumpkin', 0.15, false);
    plantAt(world, 3, 4, 'pumpkin', 0.15, true);
    state.tiles[4 * GRID.cols + 5].tilled = true;
    state.tiles[4 * GRID.cols + 6].tilled = true;
    state.tiles[5 * GRID.cols + 2].tilled = true;
    state.player.x = 470;
    state.player.y = 330;
    state.player.targetX = 470;
    state.player.targetY = 330;
    state.player.facing = 1;
    state.player.tool = TOOL_CAN;
    state.message = 'Watered! It will grow when the day ends.';
    state.messageTimer = 99;
    return { screen: SCREEN_PLAY, time: 24 };
  }

  if (name === 'harvest') {
    // Day 6 of Autumn: a full field of ripe crops, a full basket, big coins.
    state.screen = SCREEN_PLAY;
    state.day = 6;
    state.seasonIndex = 2;
    state.coins = 486;
    state.earned = 464;
    state.seeds = { wheat: 6, carrot: 4, tomato: 3, pumpkin: 2 };
    state.harvest = { wheat: 12, carrot: 8, tomato: 5, pumpkin: 3 };
    state.selected = 'pumpkin';
    plantBlock(world, 0, 0, 10, 4, [
      ['wheat', 1, false], ['pumpkin', 1, false], ['tomato', 1, false],
      ['carrot', 1, false], ['wheat', 0.85, true], ['tomato', 1, false],
    ]);
    plantBlock(world, 1, 4, 8, 2, [
      ['carrot', 1, false], ['wheat', 1, false], ['pumpkin', 0.9, true],
      ['tomato', 1, false],
    ]);
    state.player.x = 620;
    state.player.y = 300;
    state.player.targetX = 620;
    state.player.targetY = 300;
    state.player.facing = -1;
    state.player.tool = TOOL_BASKET;
    state.message = 'Pumpkin harvested! Sell it in the shop panel.';
    state.messageTimer = 99;
    return { screen: SCREEN_PLAY, time: 36 };
  }

  // Season: the Summer summary over a lush, fully grown Summer farm.
  state.screen = SCREEN_SUMMARY;
  state.day = 1;
  state.seasonIndex = 2;
  state.coins = 312;
  state.earned = 290;
  state.seeds = { wheat: 5, carrot: 3, tomato: 2, pumpkin: 1 };
  state.harvest = { wheat: 4, carrot: 2, tomato: 1, pumpkin: 0 };
  state.selected = 'wheat';
  plantBlock(world, 0, 0, 10, 6, [
    ['wheat', 1, false], ['carrot', 0.9, true], ['tomato', 0.75, true],
    ['pumpkin', 0.6, true], ['wheat', 0.4, false], ['tomato', 1, false],
  ]);
  state.player.x = 400;
  state.player.y = 420;
  state.player.targetX = 400;
  state.player.targetY = 420;
  state.player.tool = TOOL_CAN;
  state.summary = { season: 'Summer', earned: 214, harvested: 31, coins: 312, last: false };
  state.message = '';
  return { screen: SCREEN_SUMMARY, time: 48 };
}
