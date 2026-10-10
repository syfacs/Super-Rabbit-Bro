import { PLATFORM_TYPES, BLOCK_TYPES, ENTITY_TYPES, PLATFORM_ATTRIBUTES, POWERUP_TYPES } from '../config/constants.js';
import { assign as objectAssign} from '../utils/object.js';
import { randomInt } from '../utils/math.js';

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
            // {
            //     image: 'images/heartcake.png',
            //     scrollSpeed: .05,
            // },
        ],
        powerUps: [],
        bounds: { minX: 0, maxX: 4500, minY: 0, maxY: 800 },
        spawn: { x: 150, y: 500 },
        platforms: [
            // platform(200, 540, 200, 40, PLATFORM_TYPES.GRASS, { vx: 0, vy: 0.1, minY: 500, maxY: 550 }),
            // platform(260, 400, 200, 70, PLATFORM_TYPES.GRASS, { vx: 0, vy: 0.1, minY: 290, maxY: 300 }),

            platform(-100, 600, 1200, 400, PLATFORM_TYPES.GRASS),
            platform(1300, 500, 200, 500, PLATFORM_TYPES.GRASS),
            platform(1700, 400, 200, 600, PLATFORM_TYPES.GRASS),
            platform(2100, 600, 200, 400, PLATFORM_TYPES.GRASS),
            platform(2800, 600, 1800, 400, PLATFORM_TYPES.GRASS),
        ],
        blocks: [
            block(2300, 780, BLOCK_TYPES.SPIKE, 500, 20, {tpBackToSpawn: true, bypassIFrame: true, bypassImmunity: true}),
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
        powerUps: [],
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
            // 3121.9698896447094, y: 56
            block(1562, 670, BLOCK_TYPES.SPIKE, 20, 30),

            block(2700, 67, BLOCK_TYPES.SPIKE, 50, 40),
            block(2900, 37, BLOCK_TYPES.SPIKE, 50, 70),
            block(3100, 67, BLOCK_TYPES.SPIKE, 50, 40),
            block(3300, 7, BLOCK_TYPES.SPIKE, 50, 100),

            block(500, 750, BLOCK_TYPES.BOUNCE_LANTERN),
            block(1900, 850, BLOCK_TYPES.BOUNCE_LANTERN),
            block(2050, 350, BLOCK_TYPES.BOUNCE_LANTERN),
            block(3500, -20, BLOCK_TYPES.PORTAL),
            ...arcCoins(2250, -100, 5, 40),
        ],
        enemies: [
            enemy(750, 200, ENTITY_TYPES.WALKER, 100, 100, {cvx: 70}),
            enemy(2354, -250, ENTITY_TYPES.WALKER, 30, 100, {cvx: 4, maxMovement: 100}),
            enemy(3000, 0, ENTITY_TYPES.WALKER, 25, 25, {cvx: 2, maxMovement: 200}),
            // enemy(2900, 60, ENTITY_TYPES.WALKER),
            // enemy(3200, 60, ENTITY_TYPES.WALKER),
        ],
    },
    3: {
        music: 'audio/VS Sky - Mario vs Luigi Online OST.mp3',
        parallax: [],
        powerUps: [
            powerUp(2230, 347, POWERUP_TYPES.HEALTH),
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
            block(1320, 630, BLOCK_TYPES.SPIKE, 40, 25, {tpBackToSpawn: false, bypassIFrame: false, bypassImmunity: false}),
            block(1835, 206, BLOCK_TYPES.SPIKE, 20, 95, {tpBackToSpawn: false, bypassIFrame: false, bypassImmunity: false}),

            block(1500, 600, BLOCK_TYPES.BOUNCE_LANTERN),
            block(2350, 350, BLOCK_TYPES.BOUNCE_LANTERN),
            block(4800, 80, BLOCK_TYPES.PORTAL),
        ],
        enemies: [
            enemy(890, 400, ENTITY_TYPES.WALKER, 80, 100, {cvx: 5}),
            enemy(2800, 0, ENTITY_TYPES.FLYER, 150, 70, {cvx: 2.5}),
            enemy(4500, 27, ENTITY_TYPES.FLYER, 400, 100, {cvx: 1.5}),
        ],
    },
    4: {
        music: 'audio/Snow Overworld - New Super Mario Bros. U OST.mp3',
        parallax: [],
        powerUps: [
            // powerUp(760, 430, POWERUP_TYPES.SPEED),
            powerUp(1785, 206, POWERUP_TYPES.JUMP, 50, 40, {duration: 2500}),
            // powerUp(750, 576, POWERUP_TYPES.HEALTH),
            powerUp(500, 500, POWERUP_TYPES.HEALTH, 150, 125, {hp: 2}),
            powerUp(5624, 656, POWERUP_TYPES.HEALTH),
            powerUp(7504, 422, POWERUP_TYPES.HEALTH),
            powerUp(8505, 436, POWERUP_TYPES.HEALTH, 120, 95, {hp: 2}),

        ],
        bounds: { minX: 0, maxX: 9000, minY: -1000, maxY: 1100 },
        spawn: { x: 120, y: 520 },
        platforms: [
            platform(-100, 620, 900, 1500, PLATFORM_TYPES.SNOW),

            platform(950, 560, 260, 1145, PLATFORM_TYPES.ICE),
            platform(1320, 440, 220, 1145, PLATFORM_TYPES.SNOW),
            platform(1535, 250, 360, 1145, PLATFORM_TYPES.SNOW),

            platform(2105, 500, 200, 2145, PLATFORM_TYPES.SNOW, { vx: 0, vy: 2.5, minY: -200, maxY: 600 }),
            platform(2300, -300, 520, 2145, PLATFORM_TYPES.SNOW),

            platform(2900, -350, 100, 45, PLATFORM_TYPES.ICE, { vx: 1.5, vy: 0, minX: 2900, maxX: 3600 }),
            platform(3900, -200, 400, 2145, PLATFORM_TYPES.SNOW),
            platform(4290, 300, 550, 1145, PLATFORM_TYPES.SNOW),
            
            platform(4980, 480, 260, 45, PLATFORM_TYPES.ICE, { vx: 0, vy: 6.5, minY: 350, maxY: 820 }),
            platform(5350, 700, 620, 1145, PLATFORM_TYPES.SNOW),
            platform(6120, 530, 280, 1145, PLATFORM_TYPES.SNOW),
            // platform(6510, 380, 300, 1145, PLATFORM_TYPES.SNOW, { vx: -2.4, vy: 0, minX: 6150, maxX: 6850 }),
            platform(6920, 620, 550, 1145, PLATFORM_TYPES.ICE),
            platform(7420, 470, 250, 1145, PLATFORM_TYPES.ICE),

            platform(7800, 650, 300, 45, PLATFORM_TYPES.ICE, { vx: 2.5, vy: -3.5, minY: 400, maxY: 650, minX: 7750, maxX: 8100 }),
            platform(8500, 520, 700, 1500, PLATFORM_TYPES.SNOW),
        ],
        blocks: [
            // {tpBackToSpawn: true, bypassIFrame: true, bypassImmunity: true}
            // 1742.6358630122704, y: 206
            block(1513, 400, BLOCK_TYPES.SPIKE, 8, 50),
            block(2390, -325, BLOCK_TYPES.SPIKE, 35, 35),
            block(2561, -380, BLOCK_TYPES.SPIKE, 20, 90),
            block(3900, -234, BLOCK_TYPES.SPIKE, 30, 40),
            block(7333, 596, BLOCK_TYPES.SPIKE, 10, 35),

            block(6330, 480, BLOCK_TYPES.BOUNCE_LANTERN, undefined, undefined, {bounceForce: -27.5}),
            block(8700, 420, BLOCK_TYPES.PORTAL),
            ...arcCoins(450, 500, 6, 60),
            ...arcCoins(2380, -344, 6, 74),
            ...arcCoins(5413, 636, 7, 80),
        ],
        enemies: [
            enemy(1063, 500, ENTITY_TYPES.THUNDRA_BEAST, 70, 50, {maxMovement: 80}),
            enemy(1630, 150, ENTITY_TYPES.THUNDRA_BEAST, 150, 50, {maxMovement: 150, cvx: 2.5}),
            enemy(2000, 140, ENTITY_TYPES.FLYER, 120, 100, { cvx: -1, maxMovement: 120 }),
            enemy(2100, 140, ENTITY_TYPES.FLYER, 120, 100, { cvx: 1, maxMovement: 120 }),

            enemy(4509, -50, ENTITY_TYPES.THUNDRA_BEAST, 60, 80, { cvx: .8, maxMovement: 160 }),
            enemy(4609, -50, ENTITY_TYPES.THUNDRA_BEAST, 50, 55, { cvx: -1.5, maxMovement: 150 }),

            enemy(6300, -310, ENTITY_TYPES.FLYER, 350, 290, { cvx: 4, maxMovement: 1900, maxHp: 1000, hp: 1000, stompJumpForce: 1.25 }),
            enemy(5588, -300, ENTITY_TYPES.THUNDRA_BEAST, 160, 125, { cvx: 2.3, maxMovement: 200, maxHp: 2, hp: 2 }),
            enemy(8000, 230, ENTITY_TYPES.FLYER, 100, 110, { cvx: 2, maxMovement: 150 }),
            enemy(7060, 506, ENTITY_TYPES.THUNDRA_BEAST, 60, 90, { cvx: 2, maxMovement: 200 }),
        ],
    },
    5: {
        music: 'audio/Underground - New Super Mario Bros. Wii Music.mp3',
        parallax: [],
        powerUps: [
            powerUp(2850, 570, POWERUP_TYPES.HEALTH),
        ],
        bounds: { minX: 0, maxX: 4500, minY: -200, maxY: 800 },
        spawn: { x: 100, y: 500 },
        platforms: [
            platform(-100, 600, 500, 400, PLATFORM_TYPES.STONE),
            platform(-100, -200, 4600, 300, PLATFORM_TYPES.STONE),
            platform(500, 550, 100, 40, PLATFORM_TYPES.STONE, { vx: 0, vy: 2, minY: 450, maxY: 600 }),
            platform(750, 300, 150, 40, PLATFORM_TYPES.STONE, { vx: 0, vy: .5, minY: 300, maxY: 680 }),
            platform(1050, 500, 100, 40, PLATFORM_TYPES.STONE, { vx: 4, vy: 0, minX: 1050, maxX: 1600 }),
            platform(1800, 500, 600, 500, PLATFORM_TYPES.STONE),
            platform(2500, 650, 150, 30, PLATFORM_TYPES.STONE),
            platform(2800, 600, 150, 30, PLATFORM_TYPES.STONE),
            platform(3150, 650, 200, 30, PLATFORM_TYPES.STONE),
            platform(3500, 500, 1000, 500, PLATFORM_TYPES.STONE),
        ],
        blocks: [
            block(400, 650, BLOCK_TYPES.LAVA, 1400, 300, {tpBackToSpawn: true, bypassIFrame: true, bypassImmunity: true}),
            block(2400, 780, BLOCK_TYPES.SPIKE, 1200, 20, {tpBackToSpawn: true, bypassIFrame: true, bypassImmunity: true}),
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
    6: {
        completion: 'defeatEnemies',
        on_init({ world, player, level_definition }) {
            level_definition._spawnedHealth = 0;
            level_definition._startTimer = 0;
            level_definition._positions = [
                [330, 520],
                [720, 370],
                [1450, 740],
            ];

            player.jumpForce = -18.5;
        },

        update({ powerUpController, level_definition}) {
            level_definition._startTimer++;

            console.log(level_definition._startTimer)
            if (level_definition._startTimer >= 1800 && level_definition._spawnedHealth < 6) {
                level_definition._startTimer = 0;

                const pos = level_definition._positions[randomInt(0, level_definition._positions.length - 1)];
                const health_pack = powerUpController.spawn({
                    type: POWERUP_TYPES.HEALTH,
                    x: pos[0],
                    y: pos[1],
                })
                if (!health_pack) return;

                level_definition._spawnedHealth++;
            } 
        },

        music: 'audio/World 8 Bowser Theme - Music From Super Mario 3D World OST (Original Unextended Version).mp3',
        parallax: [
            {
                image: "images/backgrounds/1200px-BowsersCastleMKW.webp",
                scrollSpeed: .05,
            }
        ],
        powerUps: [
            powerUp(330, 520, POWERUP_TYPES.HEALTH),
            powerUp(720, 370, POWERUP_TYPES.JUMP),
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

// World 2 starts its own level numbering at 1.
export const WORLD_2_LEVELS = Object.freeze({
    1: {
        music: 'audio/VS Sky - Mario vs Luigi Online OST.mp3',
        backgroundTheme: 3,
        parallax: [],
        bounds: { minX: 0, maxX: 2800, minY: 0, maxY: 900 },
        spawn: { x: 100, y: 500 },
        platforms: [
            platform(-100, 600, 700, 400, PLATFORM_TYPES.CLOUD),
            platform(750, 520, 350, 40, PLATFORM_TYPES.CLOUD),
            platform(1250, 440, 350, 40, PLATFORM_TYPES.CLOUD),
            platform(1750, 520, 350, 40, PLATFORM_TYPES.CLOUD),
            platform(2250, 600, 650, 400, PLATFORM_TYPES.CLOUD),
        ],
        blocks: [
            ...arcCoins(220, 530, 5, 55),
            ...arcCoins(1280, 370, 5, 55),
            block(2600, 480, BLOCK_TYPES.PORTAL),
        ],
        powerUps: [powerUp(1850, 460, POWERUP_TYPES.HEALTH)],
        enemies: [enemy(1370, 400, ENTITY_TYPES.WALKER, 40, 40, { cvx: 1, maxMovement: 100 })],
    },
});

export const WORLD_LEVELS = Object.freeze({ 1: LEVELS, 2: WORLD_2_LEVELS });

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
    return source;
    // return structuredClone(source);
}
