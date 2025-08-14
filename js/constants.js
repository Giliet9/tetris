// Game board dimensions
export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 40; // Including hidden rows
export const VISIBLE_HEIGHT = 20; // Only show 20 rows, the rest are hidden

// Tetromino shapes and their rotations
export const TETROMINOS = {
  I: [
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 3 }],
  ],
  J: [
    [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }],
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 0 }],
    [{ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }],
  ],
  L: [
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 0 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 0, y: 2 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 0 }],
  ],
  O: [
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
  ],
  S: [
    [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }],
  ],
  T: [
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 0 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 1 }],
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 1 }],
  ],
  Z: [
    [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 0 }, { x: 2, y: 0 }],
    [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }],
  ],
};

// Colors for each Tetromino
export const COLORS = {
  I: '#FA9189',
  J: '#779ECB',
  L: '#E2CBF7',
  O: '#90d5ff',
  S: '#B3F5BC',
  T: '#F9FFB5',
  Z: '#D6F6FF',
};

// Game speeds (in seconds per line)
export const LEVEL_SPEEDS = [
  0.8,      // Level 1
  0.72,     // Level 2
  0.63,     // Level 3
  0.55,     // Level 4
  0.47,     // Level 5
  0.38,     // Level 6
  0.3,      // Level 7
  0.22,     // Level 8
  0.13,     // Level 9
  0.1,      // Level 10
  0.08,     // Level 11
  0.07,     // Level 12
  0.05,     // Level 13
  0.04,     // Level 14
  0.03,     // Level 15
];

// Scoring system
export const SCORES = {
  SINGLE: 1,  // Single line clear
  DOUBLE: 3,  // Double line clear
  TRIPLE: 5,  // Triple line clear
  TETRIS: 8,  // Tetris line clear
};

// Leveling system
export const LEVEL_GOALS = {
  FIXED: 10,  // Fixed goal: 10 lines
  VARIABLE: (level) => 5 * level,  // Variable goal: 5 times the level number
};

