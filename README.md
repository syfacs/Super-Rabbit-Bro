# Moon Rabbit Platformer — Modular Architecture

The game is intentionally split into small modules so gameplay types can be extended without editing the main loop.

## Entry point

`program.js` only creates the `Game` instance. Game orchestration lives in `src/Game.js`.

## Structure

```text
src/
├── config/
│   ├── assets.js              # Image registry
│   └── constants.js            # Shared enums/constants
├── core/
│   ├── AudioManager.js
│   ├── Input.js
│   └── Particles.js
├── controllers/
│   ├── EntityController.js     # Entity lifecycle/spawning
│   ├── PhysicsController.js    # Player/entity/platform physics + collisions
│   ├── PlayerController.js     # Player input/movement intent
│   ├── UIController.js
│   └── WorldController.js      # Converts level data into runtime objects
├── data/
│   ├── blockEntityTypes.js     # BlockEntity type registry + callbacks
│   ├── entityTypes.js          # Entity type registry + AI/action callbacks
│   ├── levels.js               # Level definitions
│   └── platformTypes.js        # Platform types + attributes + render callbacks
├── entities/
│   ├── BlockEntity.js
│   ├── Entity.js
│   ├── Platform.js
│   └── Player.js
└── render/
    └── BackgroundRenderer.js
```

## Worlds and progression

Configure worlds in `src/config/worlds.js`. Each entry has a stable `id`, an optional
display `name` (defaults to the id), and a `levelSet` pointing to `WORLD_LEVELS` in
`src/data/levels.js`. For example, set World 1's `name` to `'Autumn Festival'` to
display that name in the HUD and transition screen.

The six original levels belong to World 1, named `'1'` by default. World 2 has one
example cloud level, numbered 1. Worlds follow configuration order; levels follow
their numeric keys. Portals advance to the next level, including across worlds.
Levels with `completion: 'defeatEnemies'` advance once all enemies are defeated
(World 1's boss level uses this). Completing the last configured level shows victory.
The leaderboard uses a continuous level number, so World 2 Level 1 is recorded as 7.

Add level sets to `WORLD_LEVELS` and reference them in the world configuration to
extend the adventure without changing the game loop. `initialWorld` and
`initialLevel` on `Game` control where a new run starts; restarting resets that run
and cancels pending transitions.

## Adding an enemy

Add a definition to `src/data/entityTypes.js`:

```js
NewEnemy: {
    width: 50,
    height: 50,
    maxHp: 3,
    vx: 2,
    physicsMode: 'dynamic',
    ai(entity, context) {
        // Custom AI only.
    },
    collision: {
        stompable: true,
        damagePlayer: true,
        stompScore: 300,
    },
    asset: 'walker',
}
```

Then add an entry to a level's `enemies` array. No changes to `EntityController` or `PhysicsController` are required unless the new behavior introduces a genuinely new physics rule.

## Adding a platform

Add a type to `src/data/platformTypes.js` with:

- `attributes`: collision behavior such as `ghost`, `platform`, or `solid`
- `draw(ctx, platform)`: rendering callback

Available attributes are registered in `PLATFORM_ATTRIBUTES_DATA`.

Example:

```js
ice: {
    attributes: ['platform'],
    draw(ctx, platform) {
        // Draw the ice platform.
    },
}
```

A level can override the default attributes per instance:

```js
platform(500, 300, 200, 30, 'ice', null, ['solid'])
```

## Adding a BlockEntity

Add a definition to `src/data/blockEntityTypes.js`. A type can provide:

- `defaultSize`
- `collision`
- `update(entity, context)`
- `onPlayerCollision(context)`
- `draw(ctx, entity)`

This is where hazards, bounce objects, collectibles, portals, and future interactive blocks belong.

## Physics ownership

`PhysicsController` is the single place for physical collision resolution between:

- Player ↔ Platform
- Entity ↔ Platform
- Player ↔ Entity
- Player ↔ BlockEntity
- Player ↔ World bounds/pits

Enemy-specific behavior remains in the entity dataset; the enemy itself does not perform player collision checks.

## Bugs fixed during refactor

- Removed the boss-specific player collision implementation from `Entity`.
- Centralized player/enemy/platform collision handling in `PhysicsController`.
- Removed the old `Enemy`, `Hazard`, and `Lantern` classes in favor of data-driven `Entity` and `BlockEntity` types.
- Fixed boss weighted action selection so weights are actually cumulative rather than comparing a random number to each individual normalized weight.
- Fixed boss `MOVE` actions never completing.
- Prevented boss jump velocity from being repeatedly reset every frame.
- Fixed gravity duplication/omission by making dynamic entity gravity part of `PhysicsController`.
- Fixed the start/restart flow loading level 5 instead of level 1.
- Fixed restart state so player health is reset after Game Over/Victory.
- Fixed the jump input being consumed while airborne.
- Fixed moving-platform clamping so platforms do not drift beyond their configured bounds.
- Fixed hazards/BlockEntities receiving the correct damage context.
- Removed the old `program.js` global state/functions and unreferenced helper code.
- Kept level data separate from runtime classes so level layout changes do not require controller changes.

## Validation

Run `node tests/worlds.mjs` for the DOM/canvas stub runtime checks. These cover all
seven levels, world names in the HUD, boss progression into World 2, the final
portal, continuous leaderboard progress, and restart cancellation. All JavaScript
files also pass `node --check`.
