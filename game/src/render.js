// Everything Harvest Hollow paints: the sky and season palette, the farm grid
// with its crops at every growth stage, the farmer with his tool, the HUD with
// its day and season counter, the shop panel, the inventory bar, and the title,
// pause, season-summary and game-over screens. All art is drawn in code.

import {
  CROPS, CROP_ORDER, END_DAY_BUTTON, FONT, GOAL_COINS, GRID, SEASONS,
  SEASON_PALETTES, SELL_BUTTON, SHOP, VIEW,
} from './config.js';
import {
  SCREEN_OVER, SCREEN_PAUSED, SCREEN_SUMMARY, SCREEN_TITLE, TOOL_BASKET,
  TOOL_CAN, cropReady, cropStage, dayLabel, harvestValue, seasonName, tileCentre,
} from './world.js';

export const SCREEN_PLAY = 'play';

/** Rounded-rectangle path helper. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A soft drop shadow under a panel. */
function panel(ctx, x, y, w, h, palette) {
  ctx.fillStyle = 'rgba(40, 30, 18, 0.18)';
  roundRect(ctx, x + 3, y + 4, w, h, 14);
  ctx.fill();
  ctx.fillStyle = palette.panel;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = palette.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** A small coin: gold disc with a darker rim and a star. */
function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#c98f1b';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f1b';
  ctx.font = `bold ${Math.round(r)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 1);
}

/** The sky, sun and drifting clouds for the current season and time. */
function drawSky(ctx, palette, weather, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.55, palette.sky);
  sky.addColorStop(1, palette.grass);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Sun with rays.
  const sunX = 1180;
  const sunY = 56;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 77, 0.55)';
  ctx.lineWidth = 4;
  for (let ray = 0; ray < 8; ray += 1) {
    const angle = (ray / 8) * Math.PI * 2 + time * 0.05;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(angle) * 38, sunY + Math.sin(angle) * 38);
    ctx.lineTo(sunX + Math.cos(angle) * 48, sunY + Math.sin(angle) * 48);
    ctx.stroke();
  }

  // Clouds drift slowly; a cloudy day gets more of them.
  const clouds = weather === 'cloudy' ? 5 : 3;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let index = 0; index < clouds; index += 1) {
    const speed = 6 + index * 3;
    const cx = ((index * 340 + time * speed) % 1500) - 120;
    const cy = 30 + index * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 4, 38, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34, cy + 5, 34, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant hills.
  ctx.fillStyle = palette.grassDark;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.quadraticCurveTo(320, 520, 640, 585);
  ctx.quadraticCurveTo(960, 640, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
}

/** One crop plant, drawn at the centre of its plot, at its growth stage. */
function drawCrop(ctx, cx, cy, crop, palette, scale = 1) {
  const stage = cropStage(crop);
  const def = CROPS[crop.type];
  const s = (GRID.tile / 74) * scale;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (crop.type === 'wheat') {
    if (stage === 0) {
      ctx.fillStyle = def.seedColour;
      ctx.beginPath(); ctx.arc(-6, 6, 3, 0, Math.PI * 2); ctx.arc(6, 8, 3, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      ctx.strokeStyle = def.leafColour; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath(); ctx.moveTo(dx, 12); ctx.quadraticCurveTo(dx - 3, 0, dx + 2, -8); ctx.stroke();
      }
    } else if (stage === 2) {
      ctx.strokeStyle = '#6fae4e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const dx of [-14, -5, 5, 14]) {
        ctx.beginPath(); ctx.moveTo(dx, 14); ctx.quadraticCurveTo(dx - 4, -4, dx + 3, -16); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#d9a53a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const dx of [-16, -8, 0, 8, 16]) {
        ctx.beginPath(); ctx.moveTo(dx, 16); ctx.quadraticCurveTo(dx - 3, -6, dx + 2, -20); ctx.stroke();
        ctx.fillStyle = def.ripeColour;
        ctx.beginPath(); ctx.ellipse(dx + 2, -22, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (crop.type === 'carrot') {
    if (stage === 0) {
      ctx.fillStyle = def.seedColour;
      ctx.beginPath(); ctx.arc(0, 8, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = def.leafColour; ctx.lineWidth = 3; ctx.lineCap = 'round';
      const spread = stage === 1 ? 8 : stage === 2 ? 14 : 18;
      for (const dx of [-spread, -spread / 2, spread / 2, spread]) {
        ctx.beginPath(); ctx.moveTo(dx * 0.5, 10); ctx.quadraticCurveTo(dx, -6, dx + 3, -14 - stage * 4); ctx.stroke();
      }
      if (stage === 3) {
        ctx.fillStyle = def.ripeColour;
        ctx.beginPath(); ctx.ellipse(-8, 12, 7, 5, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(9, 12, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (crop.type === 'tomato') {
    if (stage === 0) {
      ctx.fillStyle = def.seedColour;
      ctx.beginPath(); ctx.arc(-5, 7, 3, 0, Math.PI * 2); ctx.arc(6, 9, 3, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      ctx.fillStyle = def.leafColour;
      ctx.beginPath(); ctx.ellipse(0, 2, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const r = stage === 2 ? 20 : 24;
      ctx.fillStyle = def.leafColour;
      ctx.beginPath(); ctx.ellipse(-8, 0, r * 0.7, r * 0.55, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(9, -2, r * 0.7, r * 0.55, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -10, r * 0.6, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      if (stage === 3) {
        ctx.fillStyle = def.ripeColour;
        for (const [fx, fy] of [[-14, 2], [10, 4], [0, -12], [16, -8]]) {
          ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#f2f2f2';
          ctx.beginPath(); ctx.arc(fx - 2, fy - 2, 1.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = def.ripeColour;
        }
      }
    }
  } else { // pumpkin
    if (stage === 0) {
      ctx.fillStyle = def.seedColour;
      ctx.beginPath(); ctx.arc(0, 8, 3, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      ctx.fillStyle = def.leafColour;
      ctx.beginPath(); ctx.ellipse(-6, 4, 9, 6, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(7, 2, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = def.leafColour;
      ctx.beginPath(); ctx.ellipse(-12, 2, 14, 9, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(12, 0, 14, 9, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -8, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
      if (stage === 3) {
        ctx.fillStyle = def.ripeColour;
        ctx.beginPath(); ctx.ellipse(-13, 12, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(13, 12, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#b45f14'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-13, 3); ctx.lineTo(-13, 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(13, 4); ctx.lineTo(13, 19); ctx.stroke();
      }
    }
  }
  ctx.restore();

  // A ready crop sparkles so it reads at a glance.
  if (cropReady(crop)) {
    ctx.fillStyle = '#ffe066';
    const tw = 5 * s;
    ctx.save();
    ctx.translate(cx - 26 * s, cy - 24 * s);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-tw / 2, -tw / 2, tw, tw);
    ctx.restore();
    ctx.save();
    ctx.translate(cx + 26 * s, cy - 20 * s);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4 * s, -4 * s, 8 * s, 8 * s);
    ctx.restore();
  }
  // Watered soil shows blue droplets.
  if (crop.watered && !cropReady(crop)) {
    ctx.fillStyle = '#5fb6e6';
    ctx.beginPath(); ctx.arc(cx - 22 * s, cy + 24 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 20 * s, cy + 26 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  }
}

/** The whole farm grid: grass plots, tilled soil with furrows, and crops. */
function drawFarm(ctx, state, palette, hoverTile) {
  const fieldX = GRID.x - 14;
  const fieldY = GRID.y - 14;
  const fieldW = GRID.cols * (GRID.tile + GRID.gap) - GRID.gap + 28;
  const fieldH = GRID.rows * (GRID.tile + GRID.gap) - GRID.gap + 28;
  ctx.fillStyle = 'rgba(30, 50, 20, 0.25)';
  roundRect(ctx, fieldX + 4, fieldY + 5, fieldW, fieldH, 16);
  ctx.fill();
  ctx.fillStyle = palette.grass;
  roundRect(ctx, fieldX, fieldY, fieldW, fieldH, 16);
  ctx.fill();
  ctx.strokeStyle = palette.grassDark;
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      const index = row * GRID.cols + col;
      const tile = state.tiles[index];
      const x = GRID.x + col * (GRID.tile + GRID.gap);
      const y = GRID.y + row * (GRID.tile + GRID.gap);
      if (!tile.tilled) {
        ctx.fillStyle = (col + row) % 2 === 0 ? palette.grass : palette.grassDark;
        roundRect(ctx, x, y, GRID.tile, GRID.tile, 8);
        ctx.fill();
        // Grass blades.
        ctx.strokeStyle = palette.grassDark;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (const [bx, by, lean] of [[14, 18, 4], [30, 44, -4], [52, 22, 5], [58, 52, -3]]) {
          ctx.beginPath();
          ctx.moveTo(x + bx, y + by);
          ctx.lineTo(x + bx + lean, y + by - 9);
          ctx.stroke();
        }
      } else {
        const wet = tile.crop !== null && tile.crop.watered;
        ctx.fillStyle = wet ? palette.soilDark : palette.soil;
        roundRect(ctx, x, y, GRID.tile, GRID.tile, 8);
        ctx.fill();
        // Furrows.
        ctx.strokeStyle = palette.soilLight;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let furrow = 1; furrow <= 3; furrow += 1) {
          const fy = y + (furrow * GRID.tile) / 4;
          ctx.beginPath();
          ctx.moveTo(x + 10, fy);
          ctx.lineTo(x + GRID.tile - 10, fy);
          ctx.stroke();
        }
      }
      if (tile.crop !== null) {
        const centre = tileCentre(col, row);
        drawCrop(ctx, centre.x, centre.y - 4, tile.crop, palette);
      }
      if (hoverTile !== null && hoverTile === index && state.screen === SCREEN_PLAY) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 3;
        roundRect(ctx, x - 2, y - 2, GRID.tile + 4, GRID.tile + 4, 10);
        ctx.stroke();
      }
    }
  }
}

/** The farmer: straw hat, blue shirt, and the tool in his hand. */
function drawFarmer(ctx, player, palette) {
  const bob = player.moving ? Math.sin(player.walkPhase) * 2 : 0;
  const x = player.x;
  const y = player.y + bob;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, player.y + 24, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs.
  const legSwing = player.moving ? Math.sin(player.walkPhase) * 5 : 0;
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 2); ctx.lineTo(x - 6 + legSwing, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y + 2); ctx.lineTo(x + 6 - legSwing, y + 20); ctx.stroke();

  // Body: blue overalls shirt.
  ctx.fillStyle = '#3f7fc1';
  roundRect(ctx, x - 14, y - 12, 28, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6399';
  ctx.fillRect(x - 14, y + 2, 28, 6);

  // Arm and tool, on the side the farmer faces.
  const side = player.facing;
  const handX = x + side * 16;
  const handY = y - 2;
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + side * 8, y - 6); ctx.lineTo(handX, handY); ctx.stroke();
  if (player.tool === TOOL_CAN) {
    ctx.fillStyle = '#4a90c2';
    roundRect(ctx, handX - 4, handY - 8, 20, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#35719e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(handX + 16, handY - 4); ctx.lineTo(handX + 26, handY + 4); ctx.stroke();
    ctx.fillStyle = '#7cc4ea';
    ctx.beginPath(); ctx.arc(handX + 28, handY + 8, 2, 0, Math.PI * 2); ctx.fill();
  } else if (player.tool === TOOL_BASKET) {
    ctx.fillStyle = '#a8763e';
    ctx.beginPath(); ctx.moveTo(handX - 8, handY); ctx.lineTo(handX + 12, handY); ctx.lineTo(handX + 9, handY + 12); ctx.lineTo(handX - 5, handY + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e07b28';
    ctx.beginPath(); ctx.arc(handX + 2, handY - 2, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(handX, handY - 14); ctx.lineTo(handX + side * 6, handY + 14); ctx.stroke();
    ctx.strokeStyle = '#9aa3ad';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(handX - 6, handY - 12); ctx.lineTo(handX + 8, handY - 16); ctx.stroke();
  }

  // Head and straw hat.
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(x, y - 22, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.ellipse(x, y - 28, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 29, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c98f1b';
  ctx.fillRect(x - 10, y - 31, 20, 3);
  // Eyes look the way he faces.
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath(); ctx.arc(x + side * 4, y - 22, 1.8, 0, Math.PI * 2); ctx.fill();
}

/** The top bar: game name, the day and season counter, coins, and the goal. */
function drawTopBar(ctx, state, palette) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.35)';
  roundRect(ctx, 12, 10, VIEW.width - 24, 76, 14);
  ctx.fill();
  ctx.fillStyle = palette.panel;
  roundRect(ctx, 12, 10, VIEW.width - 24, 76, 14);
  ctx.fill();
  ctx.strokeStyle = palette.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = palette.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('Harvest Hollow', 32, 40);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = palette.muted;
  ctx.fillText('Till · Plant · Water · Harvest', 34, 66);

  // Day and season counter, centred.
  ctx.fillStyle = palette.accent;
  roundRect(ctx, 470, 22, 300, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#fff8ec';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(dayLabel(state), 620, 42);
  ctx.font = `14px ${FONT}`;
  ctx.fillText(`Season ${state.seasonIndex + 1} of 4 · ${state.weather}`, 620, 64);

  // Coins.
  drawCoin(ctx, 830, 48, 16);
  ctx.fillStyle = palette.text;
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 854, 49);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = palette.muted;
  ctx.fillText('coins', 854, 68);

  // Goal progress.
  const goalX = 950;
  const goalW = 280;
  ctx.fillStyle = palette.text;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText(`Goal: earn ${GOAL_COINS} coins`, goalX, 30);
  ctx.fillStyle = '#e5dcc4';
  roundRect(ctx, goalX, 42, goalW, 16, 8);
  ctx.fill();
  const ratio = Math.min(1, state.earned / GOAL_COINS);
  ctx.fillStyle = ratio >= 1 ? '#4da34d' : palette.accent;
  if (ratio > 0) {
    roundRect(ctx, goalX, 42, Math.max(16, goalW * ratio), 16, 8);
    ctx.fill();
  }
  ctx.fillStyle = palette.muted;
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`${state.earned} / ${GOAL_COINS} earned`, goalX, 72);
}

/** The shop panel: buy seeds, sell the harvest, end the day. */
function drawShop(ctx, state, palette, mouse) {
  panel(ctx, SHOP.x, SHOP.y, SHOP.w, 520, palette);
  ctx.fillStyle = palette.text;
  ctx.font = `bold 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Seed Shop', SHOP.x + 18, SHOP.y + 26);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = palette.muted;
  ctx.fillText('Click a row to buy one seed', SHOP.x + 18, SHOP.y + 50);

  CROP_ORDER.forEach((key, index) => {
    const crop = CROPS[key];
    const y = SHOP.rowY + index * SHOP.rowH;
    const hovered = mouse.inside && mouse.x >= SHOP.x + 10 && mouse.x <= SHOP.x + SHOP.w - 10
      && mouse.y >= y && mouse.y <= y + SHOP.rowH - 8;
    const selected = state.selected === key;
    ctx.fillStyle = selected ? '#ffe9b8' : hovered ? '#f7ecd2' : '#fbf3df';
    roundRect(ctx, SHOP.x + 10, y, SHOP.w - 20, SHOP.rowH - 8, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // A tiny portrait of the crop at its ripe stage.
    drawCrop(ctx, SHOP.x + 42, y + 27, { type: key, progress: 1, watered: false }, palette);
    ctx.fillStyle = palette.text;
    ctx.font = `bold 17px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, SHOP.x + 72, y + 18);
    ctx.font = `13px ${FONT}`;
    ctx.fillStyle = palette.muted;
    ctx.fillText(`${crop.growDays} days · sells ${crop.sellPrice}c`, SHOP.x + 72, y + 38);
    ctx.fillStyle = palette.text;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${crop.seedPrice}c`, SHOP.x + SHOP.w - 20, y + 18);
    ctx.font = `13px ${FONT}`;
    ctx.fillStyle = palette.muted;
    ctx.fillText(`owned: ${state.seeds[key]}`, SHOP.x + SHOP.w - 20, y + 38);
    ctx.textAlign = 'left';
  });

  // Sell button.
  const value = harvestValue(state);
  const sellHover = mouse.inside && mouse.x >= SELL_BUTTON.x && mouse.x <= SELL_BUTTON.x + SELL_BUTTON.w
    && mouse.y >= SELL_BUTTON.y && mouse.y <= SELL_BUTTON.y + SELL_BUTTON.h;
  ctx.fillStyle = value > 0 ? (sellHover ? '#5cb85c' : '#4da34d') : '#b9b3a4';
  roundRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(value > 0 ? `Sell harvest — +${value} coins` : 'Sell harvest — basket empty', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 23);

  // End Day button.
  const endHover = mouse.inside && mouse.x >= END_DAY_BUTTON.x && mouse.x <= END_DAY_BUTTON.x + END_DAY_BUTTON.w
    && mouse.y >= END_DAY_BUTTON.y && mouse.y <= END_DAY_BUTTON.y + END_DAY_BUTTON.h;
  ctx.fillStyle = endHover ? '#e07840' : '#d96a35';
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText('End Day  (E)', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 23);

  // Keys reminder.
  ctx.fillStyle = palette.muted;
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('WASD / arrows — walk · Click a plot — work it', SHOP.x + 18, END_DAY_BUTTON.y + 66);
  ctx.fillText('Space — work your plot · 1-4 — pick a seed', SHOP.x + 18, END_DAY_BUTTON.y + 86);
  ctx.fillText('P — pause · R — restart', SHOP.x + 18, END_DAY_BUTTON.y + 106);
}

/** The inventory bar along the bottom: seeds, harvest, and the hint line. */
function drawInventory(ctx, state, palette) {
  const y = 584;
  panel(ctx, 12, y, VIEW.width - 24, 124, palette);
  ctx.fillStyle = palette.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Inventory', 32, y + 24);

  let x = 150;
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    drawCrop(ctx, x + 16, y + 52, { type: key, progress: 0, watered: false }, palette);
    ctx.fillStyle = palette.text;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`× ${state.seeds[key]}`, x + 34, y + 52);
    ctx.fillStyle = palette.muted;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`${crop.name} seeds`, x + 34, y + 72);
    x += 150;
  }

  ctx.fillStyle = palette.panelEdge;
  ctx.fillRect(x + 6, y + 18, 2, 88);
  x += 30;
  ctx.fillStyle = palette.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText('Harvest', x, y + 24);
  let hx = x;
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    drawCrop(ctx, hx + 16, y + 56, { type: key, progress: 1, watered: false }, palette, 0.7);
    ctx.fillStyle = palette.text;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`× ${state.harvest[key]}`, hx + 34, y + 52);
    ctx.fillStyle = palette.muted;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(crop.name, hx + 34, y + 72);
    hx += 118;
  }

  // Hint line, right side.
  ctx.fillStyle = palette.accent;
  ctx.font = `italic 15px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(state.message || 'Watered crops grow when the day ends.', VIEW.width - 32, y + 100);
  ctx.textAlign = 'left';
}

/** A dim veil over the farm for the overlay screens. */
function veil(ctx) {
  ctx.fillStyle = 'rgba(20, 28, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function overlayCard(ctx, palette, w, h) {
  const x = (VIEW.width - w) / 2;
  const y = (VIEW.height - h) / 2;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  roundRect(ctx, x + 4, y + 6, w, h, 18);
  ctx.fill();
  ctx.fillStyle = palette.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = palette.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y, w, h };
}

function drawTitle(ctx, state, palette) {
  veil(ctx);
  const card = overlayCard(ctx, palette, 640, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.accent;
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText('Harvest Hollow', VIEW.width / 2, card.y + 72);
  ctx.fillStyle = palette.text;
  ctx.font = `22px ${FONT}`;
  ctx.fillText('A year on your own little farm', VIEW.width / 2, card.y + 112);
  ctx.font = `17px ${FONT}`;
  ctx.fillStyle = palette.muted;
  const lines = [
    'Till the grass, plant seeds, water them, and harvest',
    'when they are ripe. Sell the harvest, buy more seeds,',
    'and earn 500 coins before Winter ends.',
    '',
    'WASD / arrows or click — walk · Click a plot — work it',
    '1-4 — pick a seed · E — end the day · P — pause',
  ];
  lines.forEach((line, index) => {
    ctx.fillText(line, VIEW.width / 2, card.y + 158 + index * 26);
  });
  ctx.fillStyle = palette.accent;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('Click or press Enter to start', VIEW.width / 2, card.y + 372);
  if (state.best > 0) {
    ctx.fillStyle = palette.muted;
    ctx.font = `15px ${FONT}`;
    ctx.fillText(`Best year so far: ${state.best} coins earned`, VIEW.width / 2, card.y + 402);
  }
  ctx.textAlign = 'left';
}

function drawPaused(ctx, palette) {
  veil(ctx);
  const card = overlayCard(ctx, palette, 420, 200);
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.text;
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText('Paused', VIEW.width / 2, card.y + 70);
  ctx.fillStyle = palette.muted;
  ctx.font = `17px ${FONT}`;
  ctx.fillText('Press P or Enter to keep farming', VIEW.width / 2, card.y + 118);
  ctx.textAlign = 'left';
}

function drawSummary(ctx, state, palette) {
  veil(ctx);
  const summary = state.summary;
  const card = overlayCard(ctx, palette, 560, 360);
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.accent;
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText(`${summary.season} is over!`, VIEW.width / 2, card.y + 66);
  ctx.fillStyle = palette.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`You earned ${summary.earned} coins this season`, VIEW.width / 2, card.y + 122);
  ctx.fillText(`and harvested ${summary.harvested} crops.`, VIEW.width / 2, card.y + 154);
  ctx.fillStyle = palette.muted;
  ctx.font = `17px ${FONT}`;
  ctx.fillText(`Coins in your pocket: ${summary.coins}`, VIEW.width / 2, card.y + 196);
  ctx.fillText(`Total earned so far: ${state.earned} / ${GOAL_COINS}`, VIEW.width / 2, card.y + 224);
  ctx.fillStyle = palette.accent;
  ctx.font = `bold 20px ${FONT}`;
  const next = SEASONS[state.seasonIndex] ?? 'Spring';
  ctx.fillText(`Press Enter — on to ${next}!`, VIEW.width / 2, card.y + 292);
  ctx.textAlign = 'left';
}

function drawOver(ctx, state, palette) {
  veil(ctx);
  const card = overlayCard(ctx, palette, 600, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.accent;
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('The year is over!', VIEW.width / 2, card.y + 70);
  ctx.fillStyle = palette.text;
  ctx.font = `22px ${FONT}`;
  ctx.fillText(`You earned ${state.earned} coins in total`, VIEW.width / 2, card.y + 122);
  ctx.fillText(`and harvested ${state.yearHarvested} crops.`, VIEW.width / 2, card.y + 156);
  ctx.font = `bold 24px ${FONT}`;
  if (state.earned >= GOAL_COINS) {
    ctx.fillStyle = '#4da34d';
    ctx.fillText('Goal beaten — a bumper year!', VIEW.width / 2, card.y + 206);
  } else {
    ctx.fillStyle = palette.muted;
    ctx.fillText(`Goal was ${GOAL_COINS} coins — so close!`, VIEW.width / 2, card.y + 206);
  }
  if (state.best > 0) {
    ctx.fillStyle = palette.muted;
    ctx.font = `17px ${FONT}`;
    ctx.fillText(`Best year: ${state.best} coins`, VIEW.width / 2, card.y + 244);
  }
  ctx.fillStyle = palette.accent;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Press R to farm another year', VIEW.width / 2, card.y + 312);
  ctx.textAlign = 'left';
}

/** Build a renderer for a canvas. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const mouse = { x: 0, y: 0, inside: false };

  return {
    /** Paint one frame of `state` on `screen`, with `time` in seconds. */
    draw(state, screen, time) {
      const palette = SEASON_PALETTES[Math.min(state.seasonIndex, SEASON_PALETTES.length - 1)];
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      drawSky(ctx, palette, state.weather, time);
      const hoverTile = mouse.inside ? hoverTileAt(state, mouse) : null;
      drawFarm(ctx, state, palette, hoverTile);
      drawFarmer(ctx, state.player, palette);
      drawTopBar(ctx, state, palette);
      drawShop(ctx, state, palette, mouse);
      drawInventory(ctx, state, palette);
      if (screen === SCREEN_TITLE) drawTitle(ctx, state, palette);
      else if (screen === SCREEN_PAUSED) drawPaused(ctx, palette);
      else if (screen === SCREEN_SUMMARY) drawSummary(ctx, state, palette);
      else if (screen === SCREEN_OVER) drawOver(ctx, state, palette);
    },
    /** The mouse position the renderer last saw, for hover highlights. */
    setMouse(next) {
      mouse.x = next.x;
      mouse.y = next.y;
      mouse.inside = next.inside;
    },
  };

  /** The tile under the mouse, or null. */
  function hoverTileAt(state, at) {
    if (state.screen !== SCREEN_PLAY) return null;
    const col = Math.floor((at.x - GRID.x) / (GRID.tile + GRID.gap));
    const row = Math.floor((at.y - GRID.y) / (GRID.tile + GRID.gap));
    if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
    const localX = at.x - GRID.x - col * (GRID.tile + GRID.gap);
    const localY = at.y - GRID.y - row * (GRID.tile + GRID.gap);
    if (localX > GRID.tile || localY > GRID.tile) return null;
    return row * GRID.cols + col;
  }
}
