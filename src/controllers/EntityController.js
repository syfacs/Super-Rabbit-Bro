import { Entity } from '../entities/Entity.js';

export class EntityController {
    constructor() {
        this.entities = [];
    }

    spawn(options) {
        const entity = new Entity(options);
        this.entities.push(entity);
        return entity;
    }

    update(context) {
        this.entities.forEach(entity => entity.update({ ...context, entities: this }));
        this.entities = this.entities.filter(entity => !entity.markedForDeletion);
    }

    draw(ctx, assets) {
        this.entities.forEach(entity => entity.draw(ctx, assets));
    }
}
