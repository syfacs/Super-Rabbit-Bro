import { PLATFORM_TYPES, BLOCK_TYPES, ENTITY_TYPES, PLATFORM_ATTRIBUTES, POWERUP_TYPES } from '../config/constants.js';
import { assign as objectAssign} from '../utils/object.js';

// args mapper (just in case ig)
const platform = (x, y, width, height, type, moveProps, attributes, friction) => {
    const mapped = { x, y, width, height, type, moveProps, attributes, friction };
    return mapped;
};
const block = (x, y, type, width, height, options) => {
    const mapped = { x, y, type, width, height };
    objectAssign(mapped, options);
    return mapped;
};
const powerUp = (x, y, type, width, height, options) => {
    const mapped = { x, y, type, width, height };
    objectAssign(mapped, options);
    return mapped;
};
const enemy = (x, y, type, width, height, options) => {
    const mapped = { x, y, type, width, height };
    objectAssign(mapped, options);
    return mapped;
};

export const LEVELS = Object.freeze({
    1: {
        music: 'audio/ROBLOX Music - badliz - The Great Strategy (ROBLOX Theme Song).mp3',
        parallax: [
            
        ],
        powerUps: [
            powerUp(620, 570, POWERUP_TYPES.HEALTH),
            powerUp(1360, 470, POWERUP_TYPES.SPEED),
            powerUp(1760, 370, POWERUP_TYPES.JUMP),
            powerUp(2920, 570, POWERUP_TYPES.SHIELD),
        ],
        bounds: { minX: 0, maxX: 4500, minY: 0, maxY: 800 },
        spawn: { x: 150, y: 500 },
        platforms: [
            platform(200, 540, 200, 40, PLATFORM_TYPES.GRASS, { vx: 0, vy: 0.1, minY: 500, maxY: 540 }),
            platform(-100, 600, 1200, 400, PLATFORM_TYPES.GRASS, null, [PLATFORM_ATTRIBUTES.ICE]),
            platform(1300, 500, 200, 500, PLATFORM_TYPES.GRASS),
            platform(1700, 400, 200, 600, PLATFORM_TYPES.GRASS),
            platform(2100, 600, 200, 400, PLATFORM_TYPES.GRASS),
            platform(2800, 600, 1800, 400, PLATFORM_TYPES.GRASS),
        ],
        blocks: [
            block(2300, 780, BLOCK_TYPES.SPIKE, 500, 20),
            block(2500, 710, BLOCK_TYPES.BOUNCE_LANTERN),
            block(4200, 480, BLOCK_TYPES.PORTAL),
            ...arcCoins(400, 550, 6, 60),
            // powerUp(600, 540, POWERUP_TYPES.HEALTH),
            ...arcCoins(2250, 450, 8, 80),
        ],
        enemies: [
            // enemy(800, 560, ENTITY_TYPES.WALKER),
            // enemy(1750, 360, ENTITY_TYPES.WALKER),
            // enemy(3100, 560, ENTITY_TYPES.WALKER),
            // enemy(3500, 560, ENTITY_TYPES.WALKER),
        ],
    },
    2: {
        music: 'audio/Super Mario 64 - Main Theme Music - Bob-Omb Battlefield.mp3',
        parallax: [],
        powerUps: [
            powerUp(420, 770, POWERUP_TYPES.SPEED),
            powerUp(680, 320, POWERUP_TYPES.JUMP),
            powerUp(1160, 470, POWERUP_TYPES.HEALTH),
            powerUp(2750, 70, POWERUP_TYPES.SHIELD),
        ],
        bounds: { minX: 0, maxX: 3800, minY: -500, maxY: 1000 },
        spawn: { x: 100, y: 700 },
        platforms: [
            platform(-100, 800, 800, 400, PLATFORM_TYPES.GRASS),
            platform(600, 350, 300, 40, PLATFORM_TYPES.GRASS),
            platform(1100, 500, 200, 800, PLATFORM_TYPES.GRASS),
            platform(1450, 700, 150, 600, PLATFORM_TYPES.GRASS),
            platform(1750, 900, 400, 400, PLATFORM_TYPES.GRASS),
            platform(2000, 400, 150, 40, PLATFORM_TYPES.GRASS),
            platform(2200, -50, 300, 40, PLATFORM_TYPES.GRASS),
            platform(2700, 100, 1200, 1200, PLATFORM_TYPES.GRASS),
        ],
        blocks: [
            block(500, 750, BLOCK_TYPES.BOUNCE_LANTERN),
            block(1900, 850, BLOCK_TYPES.BOUNCE_LANTERN),
            block(2050, 350, BLOCK_TYPES.BOUNCE_LANTERN),
            block(3500, -20, BLOCK_TYPES.PORTAL),
            ...arcCoins(2250, -100, 5, 40),
        ],
        enemies: [
            enemy(700, 310, ENTITY_TYPES.WALKER),
            // enemy(2900, 60, ENTITY_TYPES.WALKER),
            // enemy(3200, 60, ENTITY_TYPES.WALKER),
        ],
    },
    3: {
        music: 'audio/VS Sky - Mario vs Luigi Online OST.mp3',
        parallax: [],
        powerUps: [
            powerUp(820, 460, POWERUP_TYPES.SPEED),
            powerUp(1350, 610, POWERUP_TYPES.JUMP),
            powerUp(2240, 360, POWERUP_TYPES.SHIELD),
            powerUp(4420, 160, POWERUP_TYPES.HEALTH),
        ],
        bounds: { minX: 0, maxX: 5000, minY: 0, maxY: 1000 },
        spawn: { x: 100, y: 500 },
        platforms: [
            platform(-50, 600, 600, 60, PLATFORM_TYPES.CLOUD),
            platform(700, 500, 400, 40, PLATFORM_TYPES.CLOUD),
            platform(1300, 650, 300, 40, PLATFORM_TYPES.CLOUD),
            platform(1700, 300, 300, 40, PLATFORM_TYPES.CLOUD),
            platform(2200, 400, 300, 40, PLATFORM_TYPES.CLOUD),
            platform(2600, 100, 600, 40, PLATFORM_TYPES.CLOUD),
            platform(3300, 300, 200, 40, PLATFORM_TYPES.CLOUD, { vx: 2, vy: 0, minX: 3300, maxX: 3800 }),
            platform(4100, 400, 200, 40, PLATFORM_TYPES.CLOUD, { vx: 0, vy: 2.5, minY: 200, maxY: 600 }),
            platform(4400, 200, 800, 60, PLATFORM_TYPES.CLOUD),
        ],
        blocks: [
            block(1500, 600, BLOCK_TYPES.BOUNCE_LANTERN),
            block(2350, 350, BLOCK_TYPES.BOUNCE_LANTERN),
            block(4800, 80, BLOCK_TYPES.PORTAL),
        ],
        enemies: [
            enemy(800, 460, ENTITY_TYPES.WALKER),
            enemy(2800, 0, ENTITY_TYPES.FLYER, 100, 60),
            enemy(4400, 26, ENTITY_TYPES.FLYER, 450, 90),
        ],
    },
    4: {
        music: 'audio/Underground - New Super Mario Bros. Wii Music.mp3',
        parallax: [],
        powerUps: [
            powerUp(530, 500, POWERUP_TYPES.SHIELD),
            powerUp(780, 250, POWERUP_TYPES.JUMP),
            powerUp(1100, 450, POWERUP_TYPES.SPEED),
            powerUp(2850, 570, POWERUP_TYPES.HEALTH),
        ],
        bounds: { minX: 0, maxX: 4500, minY: -200, maxY: 800 },
        spawn: { x: 100, y: 500 },
        platforms: [
            platform(-100, 600, 500, 400, PLATFORM_TYPES.STONE),
            platform(-100, -200, 4600, 300, PLATFORM_TYPES.STONE),
            platform(500, 550, 100, 40, PLATFORM_TYPES.STONE, { vx: 0, vy: 2, minY: 450, maxY: 600 }),
            platform(750, 300, 150, 40, PLATFORM_TYPES.STONE, { vx: 0, vy: .5, minY: 300, maxY: 650 }),
            platform(1050, 500, 100, 40, PLATFORM_TYPES.STONE, { vx: 4, vy: 0, minX: 1050, maxX: 1600 }),
            platform(1800, 500, 600, 500, PLATFORM_TYPES.STONE),
            platform(2500, 650, 150, 30, PLATFORM_TYPES.STONE),
            platform(2800, 600, 150, 30, PLATFORM_TYPES.STONE),
            platform(3150, 650, 200, 30, PLATFORM_TYPES.STONE),
            platform(3500, 500, 1000, 500, PLATFORM_TYPES.STONE),
        ],
        blocks: [
            block(400, 650, BLOCK_TYPES.LAVA, 1400, 300),
            block(2400, 780, BLOCK_TYPES.SPIKE, 1200, 20),
            block(4200, 380, BLOCK_TYPES.PORTAL),
        ],
        enemies: [
            enemy(650, 120, ENTITY_TYPES.FLYER, 55, 55),
            enemy(1000, 320, ENTITY_TYPES.FLYER, 155, 155),
            enemy(2000, 460, ENTITY_TYPES.WALKER),
            enemy(3700, 460, ENTITY_TYPES.WALKER),
            enemy(4000, 460, ENTITY_TYPES.WALKER),
        ],
    },
    5: {
        music: 'audio/World 8 Bowser Theme - Music From Super Mario 3D World OST (Original Unextended Version).mp3',
        parallax: [],
        powerUps: [
            powerUp(330, 520, POWERUP_TYPES.HEALTH),
            powerUp(720, 370, POWERUP_TYPES.JUMP),
            powerUp(1180, 520, POWERUP_TYPES.SHIELD),
            powerUp(1450, 740, POWERUP_TYPES.SPEED),
        ],
        bounds: { minX: 0, maxX: 1600, minY: 0, maxY: 1000 },
        spawn: { x: 200, y: 700 },
        platforms: [
            platform(-100, 800, 1800, 300, PLATFORM_TYPES.STONE),
            platform(-100, 0, 100, 1000, PLATFORM_TYPES.STONE),
            platform(1600, 0, 100, 1000, PLATFORM_TYPES.STONE),
            platform(250, 550, 200, 30, PLATFORM_TYPES.STONE, undefined, [PLATFORM_ATTRIBUTES.PLATFORM]),
            platform(1150, 550, 200, 30, PLATFORM_TYPES.STONE, undefined, [PLATFORM_ATTRIBUTES.PLATFORM]),
            platform(700, 400, 200, 30, PLATFORM_TYPES.STONE, undefined, [PLATFORM_ATTRIBUTES.PLATFORM]),
        ],
        blocks: arcCoins(720, 350, 3, 50).concat([]),
        enemies: [enemy(1200, 650, ENTITY_TYPES.BOSS)],
    },
});

function arcCoins(startX, y, count, spacing) {
    return Array.from({ length: count }, (_, i) => ({
        x: startX + i * spacing,
        y: count === 1 ? y : y - Math.sin((i / (count - 1)) * Math.PI) * 120,
        type: BLOCK_TYPES.COLLECTIBLE,
    }));
}

export function getLevelDefinition(levelNumber) {
    const source = LEVELS[levelNumber];
    if (!source) throw new Error(`Unknown level: ${levelNumber}`);
    return structuredClone(source);
}
