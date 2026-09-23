export const PLAYER_ANIMATIONS = Object.freeze({
    idle: { frames: ['playerJump'], frameDuration: 12 },
    moving_left: { frames: ['playerJump'], frameDuration: 6 },
    moving_right: { frames: ['playerJump'], frameDuration: 6 },
    jump: { frames: ['playerJump'], frameDuration: 8, loop: false },
    falling: { frames: ['playerJump'], frameDuration: 8 },
    landed: { frames: ['playerJump'], frameDuration: 6, loop: false },
    dying: { frames: ['playerJump'], frameDuration: 8, loop: false },
});
