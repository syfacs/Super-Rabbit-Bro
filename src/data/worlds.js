import { WORLD_CONFIG } from '../config/worlds.js';
import { WORLD_LEVELS } from './levels.js';

export const WORLDS = Object.freeze(Object.fromEntries(WORLD_CONFIG.map(config => [
    config.id,
    { ...config, name: config.name ?? String(config.id), levels: WORLD_LEVELS[config.levelSet] },
])));

export const LEVEL_SEQUENCE = Object.freeze(WORLD_CONFIG.flatMap(({ id }) =>
    Object.keys(WORLDS[id].levels).map(level => ({ world: id, level: Number(level) }))
));

export function getWorldLevelDefinition(world, level) {
    const definition = WORLDS[world]?.levels[level];
    if (!definition) throw new Error(`Unknown level: World ${world}, Level ${level}`);
    return definition;
}

export function getLevelIndex(world, level) {
    return LEVEL_SEQUENCE.findIndex(entry => entry.world === world && entry.level === level);
}

export function getNextLevel(world, level) {
    const index = getLevelIndex(world, level);
    return index < 0 ? null : LEVEL_SEQUENCE[index + 1] ?? null;
}
