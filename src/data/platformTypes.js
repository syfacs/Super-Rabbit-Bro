import { PLATFORM_ATTRIBUTES, PLATFORM_TYPES } from '../config/constants.js';

export const PLATFORM_ATTRIBUTES_DATA = Object.freeze({
    [PLATFORM_ATTRIBUTES.GHOST]: {
        collision: 'none',
        friction: 0,
    },
    [PLATFORM_ATTRIBUTES.PLATFORM]: {
        collision: 'top',
    },
    [PLATFORM_ATTRIBUTES.SOLID]: {
        collision: 'solid',
    },
    [PLATFORM_ATTRIBUTES.ICE]: {
        collision: 'solid',
        friction: 0.985,
        subFriction: 0.985,
        logic(platform, context) {
            context.playerFriction = platform.getAttributeValue(PLATFORM_ATTRIBUTES.ICE, 'subFriction', context.playerFriction);
        },
    },
});

export const PLATFORM_TYPES_DATA = Object.freeze({
    [PLATFORM_TYPES.GRASS]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.82,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.fillStyle = '#654321'; ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            ctx.fillStyle = '#4a3018';
            for (let i = 0; i < platform.width; i += 30) {
                for (let j = 20; j < platform.height; j += 30) ctx.fillRect(platform.x + i + (j % 2) * 15, platform.y + j, 6, 6);
            }
            ctx.fillStyle = '#4ade80'; ctx.fillRect(platform.x, platform.y, platform.width, 18);
            ctx.fillStyle = '#22c55e';
            for (let i = 5; i < platform.width; i += 15) ctx.fillRect(platform.x + i, platform.y + 18, 4, 6);
        },
    },
    [PLATFORM_TYPES.CLOUD]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.82,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath(); ctx.roundRect(platform.x, platform.y, platform.width, platform.height, 25); ctx.fill();
            ctx.fillStyle = 'rgba(240, 248, 255, 0.6)';
            ctx.beginPath(); ctx.roundRect(platform.x + 5, platform.y + 10, platform.width - 10, platform.height - 15, 20); ctx.fill();
        },
    },
    [PLATFORM_TYPES.STONE]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.82,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.fillStyle = '#475569'; ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            ctx.fillStyle = '#334155'; ctx.fillRect(platform.x, platform.y, platform.width, 8);
            ctx.fillStyle = '#1e293b';
            for (let j = 18; j < platform.height; j += 25) {
                ctx.fillRect(platform.x, platform.y + j, platform.width, 2);
                const offset = ((j / 25) % 2 === 0) ? 0 : 20;
                for (let i = 0; i < platform.width; i += 40) {
                    if (platform.x + i + offset < platform.x + platform.width) ctx.fillRect(platform.x + i + offset, platform.y + j - 23, 2, 23);
                }
            }
        },
    },
    [PLATFORM_TYPES.ICE]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID, PLATFORM_ATTRIBUTES.ICE],
        friction: 0.985,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.save();
            const top = platform.y;
            const left = platform.x;
            ctx.fillStyle = '#bae6fd';
            ctx.fillRect(left, top, platform.width, platform.height);
            ctx.fillStyle = '#7dd3fc';
            ctx.fillRect(left, top, platform.width, Math.min(12, platform.height));

            const rows = Math.max(1, Math.ceil(platform.height / 32));
            for (let row = 0; row < rows; row++) {
                const y = top + 18 + row * 32;
                for (let i = 0; i < platform.width; i += 42) {
                    const wave = Math.sin((i + platform.x) * 0.045 + row * 1.7) * 8;
                    const shardHeight = 10 + Math.abs(Math.cos((i + platform.x) * 0.03 + row)) * 14;
                    ctx.fillStyle = row % 2 ? 'rgba(255,255,255,0.28)' : 'rgba(14,116,144,0.16)';
                    ctx.beginPath();
                    ctx.moveTo(left + i, y + wave);
                    ctx.lineTo(left + i + 10, y - shardHeight + wave);
                    ctx.lineTo(left + i + 19, y + wave);
                    ctx.closePath();
                    ctx.fill();
                }
            }

            ctx.strokeStyle = 'rgba(255,255,255,0.55)';
            ctx.lineWidth = 2;
            for (let i = 8; i < platform.width; i += 55) {
                const bend = Math.sin((i + platform.x) * 0.04) * 5;
                ctx.beginPath();
                ctx.moveTo(left + i, top + 3);
                ctx.lineTo(left + i + bend, top + Math.min(platform.height, 24 + Math.abs(Math.sin(i)) * 24));
                ctx.stroke();
            }
            ctx.restore();
        },
    },
    [PLATFORM_TYPES.SNOW]: {
        attributes: [PLATFORM_ATTRIBUTES.SOLID],
        friction: 0.88,
        animations: { idle: { frames: [], frameDuration: 10 } },
        draw(ctx, platform) {
            ctx.save();
            const { x, y, width, height } = platform;
            ctx.fillStyle = '#dbeafe';
            ctx.fillRect(x, y, width, height);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(x, y, width, Math.min(18, height));

            const step = 34;
            for (let i = 0; i < width; i += step) {
                const wave = Math.sin((x + i) * 0.035) * 5;
                const mound = 8 + Math.abs(Math.sin((x + i) * 0.017)) * 8;
                ctx.beginPath();
                ctx.arc(x + i + step / 2, y + 8 + wave, mound, Math.PI, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,0.96)';
                ctx.fill();
            }

            ctx.fillStyle = 'rgba(148,163,184,0.25)';
            for (let j = 24; j < height; j += 30) {
                for (let i = 5; i < width; i += 48) {
                    const offset = Math.sin((x + i) * 0.05 + j) * 5;
                    ctx.beginPath();
                    ctx.arc(x + i + offset, y + j, 3 + Math.abs(Math.cos(i + j)) * 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        },
    },
});
