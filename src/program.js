import { Game } from './Game.js';
import { GX_SDK_HOOKER } from './gx-sdk/hook.js';

const canvas = document.getElementById('gameCanvas');
if (!canvas) throw new Error('Game canvas was not found.');

GX_SDK_HOOKER.gameCreateEvent(canvas);
