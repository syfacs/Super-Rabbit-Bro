import { Game } from './src/Game.js';

const canvas = document.getElementById('gameCanvas');
if (!canvas) throw new Error('Game canvas was not found.');

const game = new Game(canvas);
game.run();
