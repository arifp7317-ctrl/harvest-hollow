// Harvest Hollow — every tuning number, crop, season and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const VIEW = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The farm grid: 10 columns by 6 rows of plots on the left of the screen. */
export const GRID = { cols: 10, rows: 6, x: 48, y: 104, tile: 74, gap: 4 };

/** The farmer's walk speed in pixels per second. */
export const PLAYER = { radius: 20, speed: 280 };

export const START_COINS = 50;
export const DAYS_PER_SEASON = 7;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
/** Earn this many coins over the whole year to beat the goal line. */
export const GOAL_COINS = 500;

/** Tile states. */
export const TILE_GRASS = 'grass';
export const TILE_TILLED = 'tilled';

/**
 * The four crops. growDays is how many watered days a seed needs to be ready;
 * seedPrice is what one seed costs in the shop; sellPrice is what one harvested
 * crop sells for. stageCount is how many visible growth stages the art shows.
 */
export const CROPS = {
  wheat: {
    key: 'wheat', name: 'Wheat', growDays: 2, seedPrice: 5, sellPrice: 12,
    seedColour: '#e8c96a', leafColour: '#5da24a', ripeColour: '#e0a92e',
  },
  carrot: {
    key: 'carrot', name: 'Carrot', growDays: 3, seedPrice: 8, sellPrice: 20,
    seedColour: '#f0a35e', leafColour: '#4d9b4f', ripeColour: '#e07b28',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', growDays: 4, seedPrice: 12, sellPrice: 32,
    seedColour: '#e0785a', leafColour: '#3f8f3a', ripeColour: '#d9382b',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', growDays: 5, seedPrice: 20, sellPrice: 55,
    seedColour: '#f2b04c', leafColour: '#4a8f3f', ripeColour: '#e8862a',
  },
};
export const CROP_ORDER = ['wheat', 'carrot', 'tomato', 'pumpkin'];

/** One palette per season: the whole farm repaints as the year turns. */
export const SEASON_PALETTES = [
  { // Spring
    sky: '#aee3f5', skyTop: '#7cc8e8', grass: '#7cc46a', grassDark: '#6ab25c',
    soil: '#8a5a34', soilDark: '#744a2a', soilLight: '#a06a3e',
    panel: '#fdf6e3', panelEdge: '#d8c9a3', text: '#3a2c1c', muted: '#7a6a52',
    accent: '#e07840', leaf: '#5da24a',
  },
  { // Summer
    sky: '#8fd4f2', skyTop: '#5fb6e6', grass: '#5fb54e', grassDark: '#54a344',
    soil: '#7d4f2c', soilDark: '#65401f', soilLight: '#96603a',
    panel: '#fdf6e3', panelEdge: '#d8c9a3', text: '#3a2c1c', muted: '#7a6a52',
    accent: '#e07840', leaf: '#4d9b4f',
  },
  { // Autumn
    sky: '#f2c98a', skyTop: '#e8a85e', grass: '#b89a4e', grassDark: '#a5873f',
    soil: '#6f4526', soilDark: '#5a371d', soilLight: '#875631',
    panel: '#fdf3dc', panelEdge: '#d8c9a3', text: '#3a2c1c', muted: '#7a6a52',
    accent: '#c95a2e', leaf: '#c98a2e',
  },
  { // Winter
    sky: '#c3d5e8', skyTop: '#9db8d4', grass: '#dfe9e4', grassDark: '#ccdcd2',
    soil: '#7a5a44', soilDark: '#644832', soilLight: '#8f6d55',
    panel: '#f4f7f5', panelEdge: '#c4d2cc', text: '#2c3a34', muted: '#6a7a72',
    accent: '#4a7a9e', leaf: '#7a9a6a',
  },
];

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'harvest-hollow-best';

/** Layout of the shop panel and its buttons, in logical pixels. */
export const SHOP = { x: 872, y: 104, w: 360, rowY: 196, rowH: 62 };
export const SELL_BUTTON = { x: 872, y: 470, w: 360, h: 44 };
export const END_DAY_BUTTON = { x: 872, y: 526, w: 360, h: 44 };
export const TOP_BAR = { h: 88 };
