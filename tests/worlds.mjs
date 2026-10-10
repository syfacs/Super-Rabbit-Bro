import assert from 'node:assert/strict';
import { Game } from '../src/Game.js';
import { GAME_STATES, BLOCK_TYPES } from '../src/config/constants.js';
import { GX_SDK_HOOKER } from '../src/gx-sdk/hook.js';
import { LEVELS } from '../src/data/levels.js';
import { WORLDS, LEVEL_SEQUENCE, getNextLevel, getWorldLevelDefinition } from '../src/data/worlds.js';

const elements = new Map();
globalThis.document = {
    getElementById(id) {
        if (!elements.has(id)) elements.set(id, {
            textContent: '', innerHTML: '', addEventListener() {},
            classList: { add() {}, remove() {} },
        });
        return elements.get(id);
    },
};
globalThis.window = {
    innerWidth: 1280, innerHeight: 720, addEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
};
globalThis.Image = class { complete = false; };
globalThis.Audio = class {
    src = '';
    play() { return Promise.resolve(); }
    pause() {}
};
globalThis.requestAnimationFrame = () => 1;
const timers = new Map();
let timerId = 0;
globalThis.setTimeout = callback => { timers.set(++timerId, callback); return timerId; };
globalThis.clearTimeout = id => timers.delete(id);
const ctx = new Proxy({
    canvas: { width: 1280 },
    createLinearGradient: () => ({ addColorStop() {} }),
}, { get: (target, key) => target[key] ?? (() => {}) });
const game = new Game({ getContext: () => ctx });
game.effects = { coin() {}, win() {}, gameover() {} };
GX_SDK_HOOKER.gameInstance = game;
const submissions = [];
// Exercise the real SDK adapter, but never send leaderboard updates externally.
globalThis.fetch = async (url, options) => {
    submissions.push(JSON.parse(options.body));
    return { ok: true };
};

assert.equal(WORLDS[1].levels, LEVELS);
assert.deepEqual(LEVEL_SEQUENCE, [1, 2, 3, 4, 5, 6].map(level => ({ world: 1, level })).concat({ world: 2, level: 1 }));
assert.equal(game.getWorldName(), '1');
WORLDS[1].name = 'Autumn Festival';
game.ui.update(game.player, game);
assert.equal(elements.get('world-display').textContent, 'Autumn Festival');
WORLDS[1].name = '1';
assert.throws(() => getWorldLevelDefinition(2, 6), /Unknown level/);
assert.equal(getNextLevel(99, 1), null);

game.startOrRestart();
for (const { world, level } of LEVEL_SEQUENCE) {
    assert.equal(game.loadLevel(level, world), true);
    const originalLog = console.log;
    console.log = () => {};
    try { game.update(); game.draw(); } finally { console.log = originalLog; }
    assert.equal(game.currentWorld, world);
    assert.equal(game.currentLevel, level);
    assert.equal(elements.get('world-display').textContent, String(world));
}
assert.equal(game.loadLevel(6, 2), false);
assert.equal(game.currentWorld, 2);

game.startOrRestart();
function finishTransition() {
    const id = game.transitionTimer;
    const callback = timers.get(id);
    assert.equal(typeof callback, 'function');
    timers.delete(id);
    const originalLog = console.log;
    console.log = () => {};
    try { callback(); } finally { console.log = originalLog; }
}
for (let level = 1; level < 6; level++) {
    assert.equal(game.currentLevel, level);
    game.elapsedTime = 1234;
    game.requestLevelTransition();
    assert.equal(game.state, GAME_STATES.TRANSITION);
    const pending = game.transitionTimer;
    game.requestLevelTransition();
    assert.equal(game.transitionTimer, pending);
    finishTransition();
    assert.equal(game.state, GAME_STATES.PLAYING);
}
// Defeating the boss completes World 1, without prematurely showing victory.
game.handleInteractions();
assert.equal(game.state, GAME_STATES.PLAYING);
game.entityController.entities.length = 0;
game.elapsedTime = 1234;
game.handleInteractions();
assert.equal(game.state, GAME_STATES.TRANSITION);
game.draw();
finishTransition();
assert.equal(game.currentWorld, 2);
assert.equal(game.currentLevel, 1);
assert.equal(game.getProgressLevel(), 7);
assert.equal(game.player.jumpForce, game.player.defaultJumpForce);
assert.deepEqual(submissions.map(entry => entry.level), [1, 2, 3, 4, 5, 6]);
assert.ok(submissions.every(entry => entry.time === 1234));

const exit = game.world.blockEntities.find(block => block.type === BLOCK_TYPES.PORTAL);
assert.ok(exit);
game.player.x = exit.x;
game.player.y = exit.y;
const originalLog = console.log;
console.log = () => {};
try { game.handleInteractions(); } finally { console.log = originalLog; }
assert.equal(game.state, GAME_STATES.VICTORY);
assert.equal(submissions.at(-1).level, 7);
assert.equal(elements.get('overlay-title').textContent, 'Victory!');

// Restarting during a transition must cancel the old world change.
game.startOrRestart();
assert.equal(game.currentWorld, 1);
assert.equal(game.currentLevel, 1);
assert.equal(game.score, 0);
game.loadLevel(6, 1);
game.requestLevelTransition();
const pending = game.transitionTimer;
game.restartLevel();
assert.equal(game.transitionTimer, null);
assert.equal(timers.has(pending), false);
assert.equal(game.currentWorld, 1);
assert.equal(game.currentLevel, 1);
game.initialWorld = 2;
game.initialLevel = 1;
game.startOrRestart();
assert.equal(game.currentWorld, 2);
assert.equal(game.currentLevel, 1);

console.log('World configuration, all seven levels, boss progression, portal victory, leaderboard, and restart checks passed.');
