export const PLAYER_ANIMATIONS = Object.freeze({
    idle: { frames: ['player'], frameDuration: 12 },
    moving_left: { frames: ['player'], frameDuration: 6 },
    moving_right: { frames: ['player'], frameDuration: 6 },
    jump: { frames: ['playerJump'], frameDuration: 8, loop: false },
    falling: { frames: ['playerJump'], frameDuration: 8 },
    landed: { frames: ['player'], frameDuration: 6, loop: false },
    dying: { frames: ['player'], frameDuration: 8, loop: false },
});
/*

-- simple
frames: [image_asset_name_from_assets.js]

-- advanced
frames: [
    {
        image: image_asset_name_from_assets.js,
        addRotation: 0,
        overwriteRotation: 10,
        overwriteWidth: 10,
        overwriteHeight: 10,
    },
    ...
]

*/ 
