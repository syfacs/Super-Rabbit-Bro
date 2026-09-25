export const ASSET_URLS = Object.freeze({
    player: 'images/rabbit.png',
    playerJump: 'images/rabbitjump.png',
    playerDied: 'images/immad.png',
    
    thundra_beast: 'images/whiterabbit.png',
    walker: 'images/mooncake-transparent-background-png.webp',
    flyer: 'images/pngtree-beautiful-red-chinese-lantern-png-image_8930997.png',
    boss: 'images/pngtree-mid-autumn-festival-delicious-moon-cakes-png-image_8965782.png',
    powerUpHealth: 'images/heartcake.png',
    powerUpSpeed: 'images/mooncake-transparent-background-png.webp',
    powerUpJump: 'images/mooncake-transparent-background-png.webp',
    powerUpShield: 'images/mc.webp',
});

export function loadAssets(urls = ASSET_URLS) {
    return Object.fromEntries(Object.entries(urls).map(([key, src]) => {
        const image = new Image();
        image.src = src;
        return [key, image];
    }));
}
