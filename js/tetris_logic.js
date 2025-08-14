import { BOARD_WIDTH, BOARD_HEIGHT, TETROMINOS, COLORS, LEVEL_SPEEDS, SCORES, LEVEL_GOALS } from './constants.js';
import { getRandomInt, clearLines, checkCollision, mergePiece, RandomGenerator } from './utils.js';

class Piece {
  constructor(shape, rotationIndex = 0) {
    this.shape = shape;
    this.rotationIndex = rotationIndex;
    this.body = shape[this.rotationIndex];
    // Get the tetromino type (I, J, L, etc.) to use as a reference for color
    const tetrominoType = Object.keys(TETROMINOS).find(key => TETROMINOS[key] === shape);
    this.color = tetrominoType;
  }

  getBody() {
    return this.body.map(block => ({
      x: block.x,
      y: block.y
    }));
  }

  nextRotation() {
    const nextIndex = (this.rotationIndex + 1) % this.shape.length;
    return new Piece(this.shape, nextIndex);
  }

  prevRotation() {
    const prevIndex = (this.rotationIndex - 1 + this.shape.length) % this.shape.length;
    return new Piece(this.shape, prevIndex);
  }
}

class Game {
  constructor() {
    this.board = this.createBoard();
    
    // CHANGE: Initialize the 7-bag randomizer
    this.randomizer = new RandomGenerator();
    
    this.currentPiece = this.getRandomPiece();
    this.nextPiece = this.getRandomPiece();
    this.holdPiece = null;
    this.canHold = true;
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.isPaused = false;
    this.gameEnded = false;
    this.isCountingDown = false;
    this.countdownValue = 3;
    this.gameStarted = false;
    this.currentX = Math.floor(BOARD_WIDTH / 2) - 1;
    this.currentY = -22;
    this.lastDrop = Date.now();
    
    // Properties to track final piece
    this.finalPiece = null;
    this.finalPieceX = 0;
    this.finalPieceY = 0;
  }

  createBoard() {
    return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
  }

  // CHANGE: Updated to use the 7-bag randomizer
  getRandomPiece() {
    const shapeType = this.randomizer.getNextTetromino();
    return new Piece(TETROMINOS[shapeType]);
  }

  movePieceLeft() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return;
    const newX = this.currentX - 1;
    if (!checkCollision(this.board, this.currentPiece, newX, this.currentY)) {
      this.currentX = newX;
    }
  }

  movePieceRight() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return;
    const newX = this.currentX + 1;
    if (!checkCollision(this.board, this.currentPiece, newX, this.currentY)) {
      this.currentX = newX;
    }
  }

  softDrop() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return false;
    const newY = this.currentY + 1;
    if (!checkCollision(this.board, this.currentPiece, this.currentX, newY)) {
      this.currentY = newY;
      return true;
    } else {
      this.pieceLockedDown();
      return false;
    }
  }

  hardDrop() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return;
    while (this.softDrop()) {}
  }

  rotatePieceClockwise() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return;
    const newPiece = this.currentPiece.nextRotation();
    if (!checkCollision(this.board, newPiece, this.currentX, this.currentY)) {
      this.currentPiece = newPiece;
    }
  }

  rotatePieceCounterClockwise() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return;
    const newPiece = this.currentPiece.prevRotation();
    if (!checkCollision(this.board, newPiece, this.currentX, this.currentY)) {
      this.currentPiece = newPiece;
    }
  }

  holdPiece() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted || !this.canHold) return;

    if (this.holdPiece) {
      const temp = this.holdPiece;
      this.holdPiece = this.currentPiece;
      this.currentPiece = temp;
    } else {
      this.holdPiece = this.currentPiece;
      this.currentPiece = this.nextPiece;
      this.nextPiece = this.getRandomPiece();
    }

    this.canHold = false;
    this.currentX = Math.floor(BOARD_WIDTH / 2) - 1;
    this.currentY = 0;
    
    // Check if the piece can be placed at spawn position
    if (checkCollision(this.board, this.currentPiece, this.currentX, this.currentY)) {
      // Store final piece data before game over
      this.finalPiece = this.currentPiece;
      this.finalPieceX = this.currentX;
      this.finalPieceY = this.currentY;
      
      this.gameOver();
    }
  }

  calculateScore(linesCleared) {
    let score = 0;
    switch (linesCleared) {
      case 1:
        score = 100 * this.level;
        break;
      case 2:
        score = 300 * this.level;
        break;
      case 3:
        score = 500 * this.level;
        break;
      case 4:
        score = 800 * this.level;
        break;
    }
    return score;
  }

  pieceLockedDown() {
    // First, save the current piece's position before merging it into the board
    const piecePositions = this.currentPiece.getBody().map(block => ({
      x: block.x + this.currentX,
      y: block.y + this.currentY
    }));
    
    // Check if any parts of the piece were above the visible playground (top of the board)
    const pieceAbovePlayground = piecePositions.some(pos => pos.y < 0);
    
    // Store the final piece information before merging
    this.finalPiece = this.currentPiece;
    this.finalPieceX = this.currentX;
    this.finalPieceY = this.currentY;
    
    // Merge the piece into the board
    mergePiece(this.board, this.currentPiece, this.currentX, this.currentY);
    this.canHold = true;
    this.checkForLineClears();
    
    // If any part of the piece was above the playground, it's game over
    if (pieceAbovePlayground) {
      this.gameOver();
      return;
    }
    
    // Prepare the next piece
    this.currentPiece = this.nextPiece;
    this.nextPiece = this.getRandomPiece();
    this.currentX = Math.floor(BOARD_WIDTH / 2) - 1;
    this.currentY = 0;
    
    // Check if the new piece can be placed at spawn position
    if (checkCollision(this.board, this.currentPiece, this.currentX, this.currentY)) {
      this.gameOver();
    }
  }

  checkForLineClears() {
    const linesCleared = clearLines(this.board);
    if (linesCleared > 0) {
      this.linesCleared += linesCleared;
      this.score += this.calculateScore(linesCleared);
      this.levelUp();
    }
  }

  levelUp() {
    const linesNeeded = LEVEL_GOALS.VARIABLE(this.level);
    if (this.linesCleared >= linesNeeded) {
      this.level++;
      this.linesCleared -= linesNeeded;
    }
  }

  isGameOver() {
    // Game is already over
    if (this.gameEnded) return true;
    
    // Check if current piece collides at spawn position
    if (checkCollision(this.board, this.currentPiece, this.currentX, this.currentY)) {
      return true;
    }
    
    // Check if any part of the current piece is above the board
    for (const block of this.currentPiece.getBody()) {
      const y = block.y + this.currentY;
      if (y < 0) {
        return true;
      }
    }
    
    return false;
  }

  gameOver() {
    if (this.gameEnded) return; // Prevent multiple game over calls
    
    this.gameEnded = true;
    this.isPaused = true;
    this.gameStarted = false;
    
    // Create a simple game over overlay
    const gameOverOverlay = document.createElement('div');
    gameOverOverlay.className = 'game-over-overlay';
    gameOverOverlay.innerHTML = `
      <div class="game-over-content">
        <h2>GAME OVER</h2>
      </div>
    `;
    
    // Add click event to close the overlay without resetting the game
    // We'll reset the game when the play button is clicked instead
    gameOverOverlay.addEventListener('click', () => {
      document.body.removeChild(gameOverOverlay);
      // Don't call resetGame() here
    });
    
    // Add the overlay to the body
    document.body.appendChild(gameOverOverlay);
    
    // Update score display
    const scoreElement = document.getElementById('score');
    if (scoreElement) {
      scoreElement.textContent = this.score;
    }
  }

  
  pauseGame() {
    if (this.gameEnded || !this.gameStarted) return;
    
    this.isPaused = !this.isPaused;
    
    if (this.isPaused) {
      // Create pause overlay
      const pauseOverlay = document.createElement('div');
      pauseOverlay.className = 'pause-overlay';
      pauseOverlay.innerHTML = `
        <div class="pause-content">
          <h2>PAUSED</h2>
          <button id="resume-button">Resume</button>
        </div>
      `;
      
      // Add click event to resume the game
      pauseOverlay.querySelector('#resume-button').addEventListener('click', () => {
        document.body.removeChild(pauseOverlay);
        this.startCountdown();
      });
      
      // Add the overlay to the body
      document.body.appendChild(pauseOverlay);
    }
  }

  startCountdown() {
    this.isCountingDown = true;
    this.countdownValue = 3;
    
    const countdownOverlay = document.createElement('div');
    countdownOverlay.className = 'countdown-overlay';
    countdownOverlay.innerHTML = '<div class="countdown-number">3</div>';
    document.body.appendChild(countdownOverlay);
    
    const countdownInterval = setInterval(() => {
      this.countdownValue--;
      
      if (this.countdownValue > 0) {
        countdownOverlay.innerHTML = `<div class="countdown-number">${this.countdownValue}</div>`;
      } else {
        clearInterval(countdownInterval);
        document.body.removeChild(countdownOverlay);
        this.isCountingDown = false;
        this.isPaused = false;
        this.gameStarted = true;
      }
    }, 1000);
  }

  resetGame() {
    // Create a completely fresh board
    this.board = this.createBoard();
    
    // Reset the randomizer for a fresh 7-bag
    this.randomizer = new RandomGenerator();
    
    this.currentPiece = this.getRandomPiece();
    this.nextPiece = this.getRandomPiece();
    this.holdPiece = null;
    this.canHold = true;
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.isPaused = false;
    
    // IMPORTANT: Make sure gameEnded is reset to false
    this.gameEnded = false;
    
    this.isCountingDown = false;
    this.gameStarted = false;
    this.currentX = Math.floor(BOARD_WIDTH / 2) - 1;
    this.currentY = 0;
    this.lastDrop = Date.now();
    
    // Reset final piece data
    this.finalPiece = null;
    this.finalPieceX = 0;
    this.finalPieceY = 0;
    
    // Update the display
    const scoreElement = document.getElementById('score');
    const levelElement = document.getElementById('level');
    const linesElement = document.getElementById('lines');
    
    if (scoreElement) scoreElement.textContent = this.score;
    if (levelElement) levelElement.textContent = this.level;
    if (linesElement) linesElement.textContent = this.linesCleared;
  }
  updateGameState() {
    if (this.isPaused || this.gameEnded || this.isCountingDown || !this.gameStarted) return;
    
    const dropInterval = LEVEL_SPEEDS[this.level - 1] * 1000; // Convert to milliseconds
    if (Date.now() - this.lastDrop > dropInterval) {
      this.softDrop();
      this.lastDrop = Date.now();
    }
  }
}

// Create and export game instance and methods
export const game = new Game();
export const movePieceLeft = () => game.movePieceLeft();
export const movePieceRight = () => game.movePieceRight();
export const softDrop = () => game.softDrop();
export const hardDrop = () => game.hardDrop();
export const rotatePieceClockwise = () => game.rotatePieceClockwise();
export const rotatePieceCounterClockwise = () => game.rotatePieceCounterClockwise();
export const holdPiece = () => game.holdPiece();
export const pauseGame = () => game.pauseGame();
export const startGame = () => game.startCountdown();
export const resetGame = () => game.resetGame();
export const updateGameState = () => game.updateGameState();
export const isGameOver = () => game.isGameOver();
export const getFinalPiece = () => game.finalPiece;
export const getFinalPiecePosition = () => ({ x: game.finalPieceX, y: game.finalPieceY });
