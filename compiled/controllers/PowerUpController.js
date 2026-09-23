import { POWER_UP_TYPES_DATA } from '../data/powerUpTypes.js';
import { PowerUp } from '../entities/PowerUp.js';
import { intersects } from '../utils/math.js';
export class PowerUpController {
    constructor() {
        this.powerUps = [];
    }
    spawn(options) {
        const powerUp = new PowerUp(options);
        this.powerUps.push(powerUp);
        return powerUp;
    }
    update(context) {
        this.powerUps.forEach(powerUp => powerUp.update(context));
        this.updatePlayerEffects(context);
        this.powerUps = this.powerUps.filter(powerUp => !powerUp.markedForDeletion);
    }
    updatePlayerEffects({ player, game, effects, particles }) {
        Object.entries(player.powerUpTimers ?? {}).forEach(([type, timer]) => {
            player.powerUpTimers[type] = timer - 1;
            if (player.powerUpTimers[type] > 0)
                return;
            delete player.powerUpTimers[type];
            const definition = POWER_UP_TYPES_DATA[type];
            if (definition?.onExpire)
                definition.onExpire({ player, game, effects, particles });
            else {
                Object.keys(definition?.modifiers ?? {}).forEach(key => {
                    player.powerUpModifiers[key] = player.basePowerUpModifiers?.[key];
                });
            }
        });
    }
    resolvePlayer(player, context) {
        for (const powerUp of this.powerUps) {
            if (powerUp.markedForDeletion || !intersects(player, powerUp))
                continue;
            powerUp.collect({ player, ...context });
        }
    }
    draw(ctx, assets) {
        this.powerUps.forEach(powerUp => powerUp.draw(ctx, assets));
    }
    clear() {
        this.powerUps.length = 0;
    }
}
