import { Platform } from '../entities/Platform.js';
import { BlockEntity } from '../entities/BlockEntity.js';

export class WorldController {
    build(definition) {
        return {
            platforms: definition.platforms.map(p => new Platform(p)),
            blockEntities: definition.blocks.map(b => new BlockEntity(b)),
            bounds: definition.bounds,
            spawn: definition.spawn,
            music: definition.music,
        };
    }
}
