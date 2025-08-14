import { TETROMINOS, BOARD_WIDTH, BOARD_HEIGHT } from './constants.js';

// Function to generate a random integer between min (inclusive) and max (inclusive)
export function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random Generator (7-bag)
export class RandomGenerator {
  constructor() {
    this.bag = [];
  }

  // Function to shuffle an array
  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = getRandomInt(0, i);
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  // Function to get the next tetromino
  getNextTetromino() {
    if (this.bag.length === 0) {
      this.fillBag();
    }
    return this.bag.pop();
  }

  // Function to fill the bag with one of each tetromino and shuffle it
  fillBag() {
    this.bag = Object.keys(TETROMINOS);
    this.shuffle(this.bag);
  }
}

// Function to check for collision between a piece and the game board
export function checkCollision(board, piece, offsetX, offsetY) {
  for (const block of piece.getBody()) {
    const x = block.x + offsetX;
    const y = block.y + offsetY;
    // Check if out of bounds or collides with an existing block
    if (x < 0 || x >= BOARD_WIDTH || y < 0 || y >= BOARD_HEIGHT || (board[y] && board[y][x])) {
      return true;
    }
  }
  return false;
}

// Function to merge a piece into the game board
export function mergePiece(board, piece, offsetX, offsetY) {
  for (const block of piece.getBody()) {
    const x = block.x + offsetX;
    const y = block.y + offsetY;
    if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
      board[y][x] = piece.color;
    }
  }
}

// Function to clear completed lines from the game board
export function clearLines(board) {
  let linesCleared = 0;
  
  // Check from bottom to top (higher y values to lower)
  for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
    if (board[y].every(cell => cell !== null)) {
      // Remove the completed line
      board.splice(y, 1);
      // Add a new empty line at the top
      board.unshift(Array(BOARD_WIDTH).fill(null));
      linesCleared++;
      // Since we removed a line and shifted everything down,
      // we need to check the same position again
      y++;
    }
  }
  
  return linesCleared;
}
