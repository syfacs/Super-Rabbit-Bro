import { assign as objectAssign } from '../utils/object.js';
export class SpriteSheetController {
    constructor(options = {}) {
        this.frames = [];
        this.frameDuration = 8;
        this.loop = true;
        this.frameIndex = 0;
        this.timer = 0;
        this.playing = true;
        this.animation = null;
        objectAssign(this, options);
        this.setAnimation(options.animation ?? null, true);
    }
    setAnimation(animation, force = false) {
        if (!animation || (!force && this.animation === animation))
            return;
        this.animation = animation;
        this.frames = [...(animation.frames ?? [])];
        this.frameDuration = animation.frameDuration ?? animation.speed ?? this.frameDuration;
        this.loop = animation.loop ?? true;
        this.frameIndex = 0;
        this.timer = 0;
        this.playing = true;
    }
    update(animation = null) {
        if (animation)
            this.setAnimation(animation);
        if (!this.playing || this.frames.length <= 1)
            return;
        this.timer++;
        if (this.timer < Math.max(1, this.frameDuration))
            return;
        this.timer = 0;
        this.frameIndex++;
        if (this.frameIndex >= this.frames.length) {
            if (this.loop)
                this.frameIndex = 0;
            else {
                this.frameIndex = this.frames.length - 1;
                this.playing = false;
            }
        }
    }
    getFrame() {
        return this.frames[this.frameIndex] ?? null;
    }
    getImage(assets) {
        const frame = this.getFrame();
        if (!frame)
            return null;
        if (typeof frame === 'string') {
            return assets?.[frame] ?? null;
        }
        return frame;
    }
    hasRenderableFrame(assets) {
        const image = this.getImage(assets);
        return Boolean(image && image.complete && image.naturalWidth > 0 && image.naturalHeight > 0);
    }
    draw(ctx, assets, x, y, width, height, { flipX = false, rotation = 0 } = {}) {
        const image = this.getImage(assets);
        if (!image || !image.complete || !image.naturalWidth || !image.naturalHeight)
            return false;
        console.log(image);
        ctx.save();
        ctx.translate(x + width / 2, y + height / 2);
        if (rotation)
            ctx.rotate(rotation);
        if (flipX)
            ctx.scale(-1, 1);
        ctx.drawImage(image, -width / 2, -height / 2, width, height);
        ctx.restore();
        return true;
    }
}
