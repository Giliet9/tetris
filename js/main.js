import { initializeController } from './controller.js';
import { render } from './renderer.js';
import { game } from './tetris_logic.js';
import { LEVEL_SPEEDS } from './constants.js';

let lastTime = 0;
let dropCounter = 0;
// Add a variable to track if game loop is running
let gameLoopRunning = false;

function gameLoop(time = 0) {
  if (game.gameEnded) {
    // Game over logic
    render(); // Final render to show game over state
    
    // Mark game loop as not running
    gameLoopRunning = false;
    return;
  }
  
  // Always render, even when paused or counting down
  render();
  
  if (!game.isPaused && !game.isCountingDown && game.gameStarted) {
    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    // LEVEL_SPEEDS are now in seconds, so multiply by 1000 to get milliseconds
    const dropInterval = LEVEL_SPEEDS[game.level - 1] * 1000;

    if (dropCounter > dropInterval) {
      game.softDrop();
      dropCounter = 0;
    }
  }

  // Keep the loop going
  gameLoopRunning = true;
  requestAnimationFrame(gameLoop);
}

// Function to initialize the game
function initializeGame() {
  // Initialize controllers
  initializeController();
  
  // Reset game variables
  lastTime = 0;
  dropCounter = 0;
  
  // Set up the play button event listener
  const playButton = document.getElementById('play-button');
  if (playButton) {
    playButton.addEventListener('click', () => {
      // Whether game ended or not, completely reset the game
      game.resetGame();
      
      // Make sure gameLoop continues
      if (!gameLoopRunning) {
        gameLoopRunning = true;
        requestAnimationFrame(gameLoop);
      }
      
      // Start the countdown to begin the game
      game.startCountdown();
    });
  }
  
  // Start the game loop
  gameLoopRunning = true;
  gameLoop();
  
  console.log("Game initialized!");
}

document.addEventListener('DOMContentLoaded', initializeGame);
