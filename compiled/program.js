import { Game } from './Game.js';
import { GX_SDK_HOOKER } from './gx-sdk/hook.js';
const canvas = document.getElementById('gameCanvas');
if (!canvas)
    throw new Error('Game canvas was not found.');
const game = new Game(canvas);
GX_SDK_HOOKER.gameCreateEvent(game);
