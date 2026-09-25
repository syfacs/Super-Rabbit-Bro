import { PHYSICS } from '../config/constants.js';
import { intersects } from '../utils/math.js';

export class PhysicsController {
    constructor({ effects, particles }) {
        this.effects = effects;
        this.particles = particles;
        this.gravity = PHYSICS.gravity;
        this.terminalVelocity = PHYSICS.terminalVelocity;
    }

    getVelocityX(body) {
        return body.getVelocityX?.() ?? body.vx + (body.cvx ?? 0)
    }

    getVelocityY(body) {
        return body.getVelocityY?.() ?? body.vy + (body.cvy ?? 0)
    }

    updatePlayer(player, world) {
        this.moveBody(player, world.platforms, {
            allowGravity: false,
            onGround: (value, platform) => {
                player.grounded = value;
                player.groundPlatform = platform ?? null;
                player.surfaceFriction = platform?.getFriction() ?? PHYSICS.friction;
            },
        });
    }

    updateEntities(entities, world) {
        for (const entity of entities) {
            if (entity.getPhysicsMode() === 'kinematic') continue;
            this.moveBody(entity, world.platforms, {
                allowGravity: true,
                onGround: (value, platform) => {
                    entity.grounded = value;
                    entity.groundPlatform = platform ?? null;
                },
            });
        }
    }

    moveBody(body, platforms, { allowGravity = true, onGround } = {}) {
        if (allowGravity) body.vy = Math.min(body.vy + this.gravity, this.terminalVelocity);

        if (this.getVelocityY(body) < 0) body.supportPlatform = null;
        const supportBeforeMove = body.supportPlatform;
        this.applySupportMotion(body);
        const previous = { x: body.x, y: body.y };

        body.x += this.getVelocityX(body);
        this.resolveHorizontal(body, platforms);

        body.y += this.getVelocityY(body);
        let groundedPlatform = this.resolveVertical(body, platforms, previous);
        if (!groundedPlatform && supportBeforeMove && this.getVelocityY(body) >= 0) {
            const supported = body.x + body.width > supportBeforeMove.x + 0.01 &&
                body.x < supportBeforeMove.x + supportBeforeMove.width - 0.01 &&
                Math.abs(body.y + body.height - supportBeforeMove.y) <= 2;
            if (supported) groundedPlatform = supportBeforeMove;
        }
        onGround?.(Boolean(groundedPlatform), groundedPlatform);

        if (groundedPlatform) {
            body.supportPlatform = groundedPlatform;
            body.y = groundedPlatform.y - body.height;
            body.vy = 0;
        } else if (body.supportPlatform) {
            const support = body.supportPlatform;
            const stillSupported = body.x + body.width > support.x + 0.01 && body.x < support.x + support.width - 0.01 &&
                Math.abs(body.y + body.height - support.y) <= 2;
            if (!stillSupported) body.supportPlatform = null;
        }
    }

    applySupportMotion(body) {
        const platform = body.supportPlatform;
        if (!platform) return;
        body.x += platform.dx ?? 0;
        body.y += platform.dy ?? 0;
    }

    resolveHorizontal(body, platforms) {
    const previousX = body.x - this.getVelocityX(body);

    const previousLeft = previousX;
    const previousRight = previousX + body.width;

    const currentLeft = body.x;
    const currentRight = body.x + body.width;

    const bodyTop = body.y;
    const bodyBottom = body.y + body.height;

    for (const platform of platforms) {
        if (platform.getCollisionMode() !== 'solid') continue;

        const platformLeft = platform.x;
        const platformRight = platform.x + platform.width;
        const platformTop = platform.y;
        const platformBottom = platform.y + platform.height;

        // The body must actually overlap the platform vertically.
        const verticalOverlap =
            bodyBottom > platformTop &&
            bodyTop < platformBottom;

        if (!verticalOverlap) continue;

        // Moving right:
        // The player's previous right edge was outside the platform,
        // and the current right edge has crossed into it.
        if (
            this.getVelocityX(body) > 0 &&
            previousRight <= platformLeft &&
            currentRight > platformLeft
        ) {
            body.x = platformLeft - body.width;
            body.vx = 0;
            continue;
        }

        // Moving left:
        // The player's previous left edge was outside the platform,
        // and the current left edge has crossed into it.
        if (
            this.getVelocityX(body) < 0 &&
            previousLeft >= platformRight &&
            currentLeft < platformRight
        ) {
            body.x = platformRight;
            body.vx = 0;
            continue;
        }
    }
}

    resolveVertical(body, platforms, previous) {
        let groundedPlatform = null;
        for (const platform of platforms) {
            const mode = platform.getCollisionMode();
            if (mode === 'none') continue;

            const horizontalOverlap = body.x < platform.x + platform.width + 0.5 && body.x + body.width > platform.x - 0.5;
            if (!horizontalOverlap) continue;

            const previousBottom = previous.y + body.height;
            const currentBottom = body.y + body.height;
            const previousTop = previous.y;
            const currentTop = body.y;

            if (this.getVelocityY(body) >= 0 && previousBottom <= platform.y + 15 && currentBottom >= platform.y && (mode === 'top' || mode === 'solid')) {
                body.y = platform.y - body.height;
                body.vy = 0;
                groundedPlatform = platform;
            } else if (this.getVelocityY(body) < 0 && mode === 'solid' && previousTop >= platform.y + platform.height && currentTop <= platform.y + platform.height) {
                body.y = platform.y + platform.height;
                body.vy = 0;
            }
        }
        return groundedPlatform;
    }

    resolveWorldBounds(player, bounds) {
        if (player.x < bounds.minX) {
            player.x = bounds.minX;
            player.vx = Math.max(0, player.vx);
        }
        if (player.x + player.width > bounds.maxX) {
            player.x = bounds.maxX - player.width;
            player.vx = Math.min(0, player.vx);
        }
    }

    resolvePlayerEntities(player, entities, world) {
        for (const entity of entities) {
            if (entity.markedForDeletion || !intersects(player, entity)) continue;
            const collision = entity.getCollisionProfile();
            const previousBottom = player.y + player.height - this.getVelocityY(player);
            const enemyMiddle = entity.y + entity.height * 0.5;
            const isStomp = this.getVelocityY(player) > 0 && previousBottom <= enemyMiddle;

            if (isStomp && collision.stompable && entity.invulnTimer <= 0) this.stompEntity(player, entity, collision, world);
            else if (collision.damagePlayer && entity.invulnTimer <= 0) player.takeDamage(entity.x + entity.width / 2, { ...world, collision });
        }
    }

    stompEntity(player, entity, collision, world) {
        if (collision.onStomp) {
            collision.onStomp(entity, { player, game: world.game, effects: this.effects, particles: this.particles });
            return;
        }

        this.particles.spawn(entity.x + entity.width / 2, entity.y + entity.height / 2, '#FBBF24', 20);
        this.effects.stomp();
        player.vy = player.jumpForce * (entity.stompJumpForce ?? collision.jumpForce ?? 1);

        if (entity.hp && entity.hp > 1) {
            entity.hp -= 1;
            return;
        }

        entity.markedForDeletion = true;
        world.game.score += collision.stompScore ?? 200;
    }

    resolvePlayerBlockEntities(player, blockEntities, world) {
        for (const entity of blockEntities) {
            if (entity.markedForDeletion || !intersects(player, entity)) continue;
            const previousBottom = player.y + player.height - this.getVelocityY(player);
            const isDescending = this.getVelocityY(player) >= 0;
            const isTopBounce = isDescending && previousBottom < entity.y + entity.height / 2;
            if (entity.requiresTopCollision() && !isTopBounce) continue;
            entity.onPlayerCollision({ player, physics: this, game: world.game, effects: this.effects, particles: this.particles });
        }
    }

    bouncePlayer(player, entity) {
        player.vy = entity.bounceForce ?? -30;
        this.effects.bounce();
        this.particles.spawn(entity.x + entity.width / 2, entity.y, '#FCD34D', 15);
    }

    resolvePit(player, world) {
        if (player.y <= world.bounds.maxY + 300) return false;
        if (player.health - 1 > 0) {
            player.x = world.spawn.x;
            player.y = world.spawn.y;
            player.vx = 0;
            player.vy = 0;
        }
        player.takeDamage(player.x, { ...world, collision: {bypassIFrame: true, bypassImmunity: true} });
        return true;
    }
}
