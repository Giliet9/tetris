import { game, getFinalPiece, getFinalPiecePosition, isGameOver } from './tetris_logic.js';
import { BOARD_WIDTH, BOARD_HEIGHT, VISIBLE_HEIGHT, COLORS } from './constants.js';

const canvas = document.getElementById('gameCanvas');
const context = canvas.getContext('2d');
const BLOCK_SIZE = 30; // Size of each block in pixels

// Set canvas dimensions - only show the visible part of the board
canvas.width = BOARD_WIDTH * BLOCK_SIZE;
canvas.height = VISIBLE_HEIGHT * BLOCK_SIZE;

// Remove any CSS sizing to ensure the canvas is displayed at its actual size
canvas.style.width = canvas.width + 'px';
canvas.style.height = canvas.height + 'px';

// Get the next piece preview element
const nextPieceElement = document.querySelector('.next-piece-preview');
const nextPieceContext = document.createElement('canvas').getContext('2d');
nextPieceElement.appendChild(nextPieceContext.canvas);
nextPieceContext.canvas.width = 120;
nextPieceContext.canvas.height = 120;

// Function to draw a single block
function drawBlock(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
}

// Count consecutive non-empty lines from the bottom
function countFilledLinesFromBottom() {
  let count = 0;
  
  // Start from the bottom row and count up
  for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
    if (game.board[y].some(cell => cell !== null)) {
      count++;
    } else {
      // If we find an empty row after filled rows, stop counting
      if (count > 0) {
        break;
      }
    }
  }
  
  return count;
}

// Calculate the row to start rendering from
function calculateStartRow() {
  // In all cases, we're showing 20 rows total
  
  // PHASE 3: If we've scrolled enough to show the top 20 rows, lock there
  if (BOARD_HEIGHT - VISIBLE_HEIGHT <= 0) {
    return 0; // Locked to top 20 rows
  }
  
  // PHASE 1 & 2: Count filled lines from the bottom to determine scroll
  const filledLines = countFilledLinesFromBottom();
  
  // PHASE 1: 9 or fewer filled lines - show bottom 20 rows
  if (filledLines <= 9) {
    return BOARD_HEIGHT - VISIBLE_HEIGHT; // Show bottom 20 rows
  }
  
  // PHASE 2: 10+ filled lines - scroll to maintain 9 visible filled lines
  // Calculate how many lines to scroll
  let scrollAmount = filledLines - 9;
  
  // Don't scroll beyond showing the top 20 rows
  scrollAmount = Math.min(scrollAmount, BOARD_HEIGHT - VISIBLE_HEIGHT);
  
  // Return the starting row for rendering
  return (BOARD_HEIGHT - VISIBLE_HEIGHT) - scrollAmount;
}

// Function to render the game board
function renderBoard() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  
  // Calculate which row to start rendering from
  const startRow = calculateStartRow();
  
  /* Draw grid lines for visual guidance
  context.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  for (let x = 0; x <= BOARD_WIDTH; x++) {
    context.beginPath();
    context.moveTo(x * BLOCK_SIZE, 0);
    context.lineTo(x * BLOCK_SIZE, canvas.height);
    context.stroke();
  }
  
  for (let y = 0; y <= VISIBLE_HEIGHT; y++) {
    context.beginPath();
    context.moveTo(0, y * BLOCK_SIZE);
    context.lineTo(canvas.width, y * BLOCK_SIZE);
    context.stroke();
  }*/
  
  // Render the blocks
  for (let displayY = 0; displayY < VISIBLE_HEIGHT; displayY++) {
    const boardY = startRow + displayY;
    
    if (boardY >= 0 && boardY < BOARD_HEIGHT) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const block = game.board[boardY][x];
        if (block) {
          drawBlock(context, x, displayY, COLORS[block]);
        }
      }
    }
  }
  
  return startRow;
}

// Function to render the current falling piece
function renderPiece() {
  if (!game.currentPiece) return;
  
  // Calculate which row to start rendering from
  const startRow = calculateStartRow();
  
  // When game is over, we should show the final piece that caused the game over
  if (game.gameEnded) {
    // Render the final piece at its final position if available
    const finalPiece = getFinalPiece();
    if (finalPiece) {
      const finalPosition = getFinalPiecePosition();
      
      finalPiece.getBody().forEach(block => {
        const x = block.x + finalPosition.x;
        const y = block.y + finalPosition.y - startRow;
        
        // Only render if the piece is in the visible area
        if (y >= 0 && y < VISIBLE_HEIGHT) {
          drawBlock(context, x, y, COLORS[finalPiece.color]);
        }
      });
    }
    return;
  }
  
  // Normal game piece rendering for active gameplay
  game.currentPiece.getBody().forEach(block => {
    const x = block.x + game.currentX;
    const y = block.y + game.currentY - startRow;
    
    // Only render if the piece is in the visible area
    if (y >= 0 && y < VISIBLE_HEIGHT) {
      drawBlock(context, x, y, COLORS[game.currentPiece.color]);
    }
  });
}

// Function to render the next piece preview
function renderNextPiece() {
  nextPieceContext.clearRect(0, 0, nextPieceContext.canvas.width, nextPieceContext.canvas.height);
  
  if (!game.nextPiece) return;
  
  // Calculate dimensions of the next piece to center it
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  
  game.nextPiece.getBody().forEach(block => {
    minX = Math.min(minX, block.x);
    maxX = Math.max(maxX, block.x);
    minY = Math.min(minY, block.y);
    maxY = Math.max(maxY, block.y);
  });
  
  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const previewBlockSize = Math.min(
    nextPieceContext.canvas.width / (width + 2), 
    nextPieceContext.canvas.height / (height + 2)
  );
  
  const offsetX = (nextPieceContext.canvas.width - width * previewBlockSize) / 2;
  const offsetY = (nextPieceContext.canvas.height - height * previewBlockSize) / 2;
  
  // Draw the next piece blocks
  game.nextPiece.getBody().forEach(block => {
    const x = (block.x - minX) * previewBlockSize + offsetX;
    const y = (block.y - minY) * previewBlockSize + offsetY;
    
    nextPieceContext.fillStyle = COLORS[game.nextPiece.color];
    nextPieceContext.fillRect(x, y, previewBlockSize, previewBlockSize);
    nextPieceContext.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    nextPieceContext.strokeRect(x, y, previewBlockSize, previewBlockSize);
  });
}

// Function to update the score display
function updateScoreDisplay() {
  const scoreElement = document.getElementById('score');
  const levelElement = document.getElementById('level');
  const linesElement = document.getElementById('lines');
  
  if (scoreElement) scoreElement.textContent = game.score;
  if (levelElement) levelElement.textContent = game.level;
  if (linesElement) linesElement.textContent = game.linesCleared;
}

// Main render function
export function render() {
  renderBoard();
  renderPiece();
  renderNextPiece();
  updateScoreDisplay();
}
