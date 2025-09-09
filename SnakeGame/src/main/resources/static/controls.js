import { changeDirection } from './snake.js';

export function setupControls() {
    document.addEventListener("keydown", changeDirection);
}
