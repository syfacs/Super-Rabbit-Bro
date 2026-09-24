export const CAMERA = {
    zoom: 1,
    mobileZoom: 0.5,
    viewHeight: 1.5,
    mobileViewHeight: 2,
};

export const PHYSICS = {
    gravity: 0.55,
    terminalVelocity: 15,
    friction: 0.82,
};

export const GAME_STATES = Object.freeze({
    START: 'START',
    PLAYING: 'PLAYING',
    DYING: 'DYING',
    GAMEOVER: 'GAMEOVER',
    TRANSITION: 'TRANSITION',
    VICTORY: 'VICTORY',
});

export const ENTITY_TYPES = Object.freeze({
    WALKER: 'walker',
    FLYER: 'flyer',
    BOSS: 'boss',
    THUNDRA_BEAST: 'thundraBeast',
});

export const PLATFORM_TYPES = Object.freeze({
    GRASS: 'grass',
    CLOUD: 'cloud',
    STONE: 'stone',
    ICE: 'ice',
    SNOW: 'snow',
});

export const POWERUP_TYPES = Object.freeze({
    HEALTH: 'health',
    SPEED: 'speed',
    JUMP: 'jump',
    SHIELD: 'shield',
});

export const PLAYER_STATES = Object.freeze({
    IDLE: 'idle',
    MOVING_LEFT: 'moving_left',
    MOVING_RIGHT: 'moving_right',
    JUMP: 'jump',
    FALLING: 'falling',
    LANDED: 'landed',
    DYING: 'dying',
});

export const BLOCK_TYPES = Object.freeze({
    SPIKE: 'spike',
    LAVA: 'lava',
    BOUNCE_LANTERN: 'bounceLantern',
    COLLECTIBLE: 'collectible',
    PORTAL: 'portal',
});

export const PLATFORM_ATTRIBUTES = Object.freeze({
    GHOST: 'ghost',
    PLATFORM: 'platform',
    SOLID: 'solid',
    ICE: 'ice',
});
