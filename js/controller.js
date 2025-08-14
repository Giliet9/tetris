import { movePieceLeft, movePieceRight, softDrop, hardDrop, rotatePieceClockwise, rotatePieceCounterClockwise, holdPiece, pauseGame } from './tetris_logic.js';

const keyBindings = {
  ArrowLeft: movePieceLeft,
  ArrowRight: movePieceRight,
  ArrowDown: softDrop,
  Space: hardDrop,
  ArrowUp: rotatePieceClockwise,
  KeyX: rotatePieceClockwise,
  ControlLeft: rotatePieceCounterClockwise,
  KeyZ: rotatePieceCounterClockwise,
  Escape: pauseGame,
  F1: pauseGame,
  Numpad8: hardDrop,
  Numpad4: movePieceLeft,
  Numpad6: movePieceRight,
  Numpad2: softDrop,
  Numpad0: holdPiece,
};

function handleKeyPress(event) {
  const action = keyBindings[event.code];
  if (action) {
    action();
    event.preventDefault();
  }
}

export function initializeController() {
  window.addEventListener('keydown', handleKeyPress);
}

export function removeController() {
  window.removeEventListener('keydown', handleKeyPress);
}
