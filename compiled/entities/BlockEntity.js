import { BLOCK_ENTITY_TYPES } from '../data/blockEntityTypes.js';
import { assign as objectAssign } from '../utils/object.js';
import { SpriteSheetController } from '../core/SpriteSheetController.js';
export class BlockEntity {
    constructor(options = {}) {
        const definition = BLOCK_ENTITY_TYPES[options.type];
        if (!definition)
            throw new Error(`Unknown BlockEntity type: ${options.type}`);
        const size = definition.defaultSize ?? {};
        this.x = 0;
        this.y = 0;
        this.width = size.width ?? 20;
        this.height = size.height ?? 20;
        this.type = options.type;
        this.markedForDeletion = false;
        this.animation = 'idle';
        this.sprite = new SpriteSheetController();
        objectAssign(this, options);
        this.baseY = this.y;
    }
    update(context) {
        const definition = BLOCK_ENTITY_TYPES[this.type];
        definition?.update?.(this, context);
        this.sprite.update(definition?.animations?.[this.animation]);
    }
    requiresTopCollision() {
        return BLOCK_ENTITY_TYPES[this.type]?.collision === 'bounce';
    }
    onPlayerCollision(context) {
        const definition = BLOCK_ENTITY_TYPES[this.type];
        definition?.onPlayerCollision?.({ entity: this, ...context });
    }
    draw(ctx, assets) {
        const definition = BLOCK_ENTITY_TYPES[this.type];
        const animation = definition?.animations?.[this.animation];
        if (animation && this.sprite.draw(ctx, assets, this.x, this.y, this.width, this.height))
            return;
        definition?.draw?.(ctx, this);
    }
}
