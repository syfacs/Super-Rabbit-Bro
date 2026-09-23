import { PLATFORM_TYPES_DATA, PLATFORM_ATTRIBUTES_DATA } from '../data/platformTypes.js';
import { SpriteSheetController } from '../core/SpriteSheetController.js';
import { assign as objectAssign } from '../utils/object.js';
export class Platform {
    constructor(options = {}) {
        const definition = PLATFORM_TYPES_DATA[options.type] ?? PLATFORM_TYPES_DATA.grass;
        objectAssign(this, {
            x: 0, y: 0, width: 0, height: 0,
            type: options.type, moveProps: null,
            friction: definition.friction ?? 0.82,
            attributes: [...(definition.attributes ?? [])],
            animation: 'idle',
        });
        objectAssign(this, options);
        this.attributes = [...(options.attributes ?? definition.attributes ?? [])];
        this.friction = options.friction ?? definition.friction ?? 0.82;
        this.vx = this.moveProps?.vx ?? 0;
        this.vy = this.moveProps?.vy ?? 0;
        this.dx = 0;
        this.dy = 0;
        this.sprite = new SpriteSheetController();
    }
    hasAttribute(attribute) { return this.attributes.includes(attribute); }
    getAttributeValue(attribute, key, fallback = undefined) {
        return PLATFORM_ATTRIBUTES_DATA[attribute]?.[key] ?? fallback;
    }
    getCollisionMode() {
        for (const attribute of this.attributes) {
            const mode = PLATFORM_ATTRIBUTES_DATA[attribute]?.collision;
            if (mode)
                return mode;
        }
        return 'none';
    }
    getFriction() {
        let friction = this.friction;
        const context = { playerFriction: friction };
        this.applyAttributes(context);
        return context.playerFriction;
    }
    applyAttributes(context) {
        for (const attribute of this.attributes)
            PLATFORM_ATTRIBUTES_DATA[attribute]?.logic?.(this, context);
    }
    update(game) {
        this.dx = 0;
        this.dy = 0;
        if (!this.moveProps || game.state !== 'PLAYING')
            return;
        const previousX = this.x;
        const previousY = this.y;
        this.x += this.vx;
        this.y += this.vy;
        if (this.moveProps.minX !== undefined && (this.x < this.moveProps.minX || this.x > this.moveProps.maxX)) {
            this.vx *= -1;
            this.x = Math.max(this.moveProps.minX, Math.min(this.x, this.moveProps.maxX));
        }
        if (this.moveProps.minY !== undefined && (this.y < this.moveProps.minY || this.y > this.moveProps.maxY)) {
            this.vy *= -1;
            this.y = Math.max(this.moveProps.minY, Math.min(this.y, this.moveProps.maxY));
        }
        this.dx = this.x - previousX;
        this.dy = this.y - previousY;
        this.sprite.update(PLATFORM_TYPES_DATA[this.type]?.animations?.[this.animation]);
    }
    draw(ctx, assets) {
        const definition = PLATFORM_TYPES_DATA[this.type];
        const animation = definition?.animations?.[this.animation];
        if (animation && this.sprite.draw(ctx, assets, this.x, this.y, this.width, this.height))
            return;
        definition?.draw?.(ctx, this);
    }
}
