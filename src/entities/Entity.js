import { ENTITY_TYPES_DATA } from '../data/entityTypes.js';
import { weightedRandom } from '../utils/math.js';
import { SpriteSheetController } from '../core/SpriteSheetController.js';
import { assign as objectAssign} from '../utils/object.js';

export class Entity {
    constructor(options = {}) {
        const definition = ENTITY_TYPES_DATA[options.type];
        if (!definition) throw new Error(`Unknown Entity type: ${options.type}`);

        this.x = 0;
        this.y = 0;
    
        // dynamic velocity
        this.vx = 0;
        this.vy = 0;

        // constant velocity
        this.cvx = definition.cvx ?? 0;
        this.cvy = definition.cvy ?? 0;

        this.type = options.type;
        this.width = definition.width;
        this.height = definition.height;

        this.maxHp = definition.maxHp;
        this.hp = this.maxHp;
        this.invulnTimer = 0;
        this.markedForDeletion = false;
        this.grounded = false;
        this.state = 'IDLE';
        this.actionTimer = 0;
        this.finishedAction = null;
        this.chargeInitialDirection = 1;
        this.animation = 'idle';
        this.actionAnimation = null;
        this.sprite = new SpriteSheetController();
        
        objectAssign(this, options);
        
        this.startX = this.x;
        this.startY = this.y;
    }

    getVelocityX() {
        return this.vx + this.cvx
    }

    getVelocityY() {
        return this.vy + this.cvy
    }

    update(context) {
        if (context.game.state !== 'PLAYING') return;
        if (this.invulnTimer > 0) this.invulnTimer--;

        const definition = ENTITY_TYPES_DATA[this.type];
        definition.update?.(this, context);
        if (definition.ai) definition.ai(this, context);
        if (definition.actions) this.updateActions(context, definition.actions);
        this.updateAnimation(definition.animations);
    }

    updateActions(context, actions) {
        this.actionTimer++;
        if (this.state === 'IDLE') {
            const selected = weightedRandom(Object.entries(actions));
            if (!selected) return;

            // checks if the action can be performed
            const [name, action] = selected;
            if (action.allocate && action.allocate(this, context) !== true) return;

            this.state = name;
            this.actionAnimation = action.animation ?? null;
            this.actionTimer = 0;
            return;
        }

        if (this.state === 'ACTION_FINISHED') {
            if (!this.finishedAction) {
                this.state = 'IDLE';
                this.actionAnimation = null;
                this.actionTimer = 0;
                return;
            }

            const args = { ...context, actionTimer: this.actionTimer };
            const endlag = this.finishedAction.endlag instanceof Function ? (this.finishedAction.endlag(this, args) ?? 0) : (this.finishedAction.endlag ?? 0);
            this.finishedAction.onEndlag?.(this, args);
            if (this.actionTimer > endlag) {
                this.state = 'IDLE';
                this.actionAnimation = null;
                this.actionTimer = 0;
                
                this.finishedAction.onFinished?.(this, args);
                this.finishedAction = null;
            }
            return;
        }

        const action = actions[this.state];
        if (!action) {
            this.state = 'IDLE';
            this.actionAnimation = null;
            this.actionTimer = 0;
            return;
        }

        const args = { ...context, actionTimer: this.actionTimer };
        const windup = action.windup instanceof Function ? (action.windup(this, args) ?? 0) : (action.windup ?? 0);
        if (this.actionTimer <= windup) {
            action.onWindup?.(this, args);
            return;
        }

        const finished = action.update?.(this, args);
        if (finished === true) {
            this.state = 'ACTION_FINISHED';
            this.finishedAction = action;
            this.actionTimer = 0;
        }
    }


    updateAnimation(animations) {
        const next = this.actionAnimation && animations?.[this.actionAnimation] ? this.actionAnimation : (animations?.[this.state.toLowerCase()] ? this.state.toLowerCase() : (this.grounded ? 'idle' : 'fall'));
        this.animation = animations?.[next] ? next : 'idle';
        this.sprite.update(animations?.[this.animation]);
    }

    getCollisionProfile() {
        return ENTITY_TYPES_DATA[this.type]?.collision ?? {};
    }

    getPhysicsMode() {
        return ENTITY_TYPES_DATA[this.type]?.physicsMode ?? 'dynamic';
    }

    draw(ctx, assets) {
        if (this.invulnTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) return;
        const definition = ENTITY_TYPES_DATA[this.type];
        const animation = definition.animations?.[this.animation];

        ctx.save();
        const renderedAnimation = animation && this.sprite.draw(ctx, assets, this.x, this.y, this.width, this.height, {
            flipX: this.getVelocityX() > 0 && this.type !== 'flyer',
        });

        if (!renderedAnimation && definition.draw) {
            definition.draw(ctx, this);
        } else if (!renderedAnimation) {
            const image = assets[definition.asset];
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            if (this.getVelocityX() > 0 && this.type !== 'flyer') ctx.scale(-1, 1);
            if (image?.complete && image.naturalWidth > 0) ctx.drawImage(image, -this.width / 2, -this.height / 2, this.width, this.height);
            else {
                ctx.fillStyle = definition.fallbackColor ?? 'orange';
                ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
            }
        }

        if (definition.drawOverlay) {
            ctx.save();
            ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
            definition.drawOverlay(ctx, this);
            ctx.restore();
        }
        ctx.restore();
    }

}
