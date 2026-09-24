import { POWER_UP_TYPES_DATA } from '../data/powerUpTypes.js';
import { SpriteSheetController } from '../core/SpriteSheetController.js';
import { assign as objectAssign } from '../utils/object.js';

export class PowerUp {
    constructor(options = {}) {
        const definition = POWER_UP_TYPES_DATA[options.type];
        if (!definition) throw new Error(`Unknown PowerUp type: ${options.type}`);

        this.x = 0;
        this.y = 0;
        this.width = definition.width ?? 24;
        this.height = definition.height ?? 24;
        this.duration = definition.duration ?? null;
        this.type = options.type;
        this.markedForDeletion = false;
        this.baseY = 0;
        this.animation = 'idle';
        this.sprite = null;
        objectAssign(this, options);
        this.baseY = this.y;
        this.sprite = new SpriteSheetController();
    }

    update(context) {
        POWER_UP_TYPES_DATA[this.type]?.update?.(this, context);
        const definition = POWER_UP_TYPES_DATA[this.type];
        if (definition?.bob !== false) this.y = this.baseY + Math.sin(Date.now() / (definition.bobSpeed ?? 220)) * (definition.bobHeight ?? 5);
        this.sprite.update(definition?.animations?.[this.animation]);
    }

    collect(context) {
        const definition = POWER_UP_TYPES_DATA[this.type];
        const { player } = context;
        if (this.duration > 0 && player) {
            objectAssign(player.powerUpModifiers, definition.modifiers);
            player.powerUpTimers[this.type] = this.duration;
        }
        definition?.onCollect?.({ powerUp: this, ...context });
        this.markedForDeletion = true;
    }

    draw(ctx, assets) {
        const definition = POWER_UP_TYPES_DATA[this.type];
        const animation = definition?.animations?.[this.animation];
        if (animation && this.sprite.draw(ctx, assets, this.x, this.y, this.width, this.height)) return;
        const image = assets?.[definition?.asset];
        if (image?.complete) {
            ctx.drawImage(image, this.x, this.y, this.width, this.height);
            return;
        }
        definition?.drawFallback?.(ctx, this);
    }
}
