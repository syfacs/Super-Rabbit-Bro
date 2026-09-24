
export function intersects(a, b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
}

export function weightedRandom(entries) {
    const valid = entries.filter(([, value]) => (value.weight ?? 0) > 0);
    const total = valid.reduce((sum, [, value]) => sum + value.weight, 0);
    if (!total) return null;

    let cursor = Math.random() * total;
    for (const [key, value] of valid) {
        cursor -= value.weight;
        if (cursor <= 0) return [key, value];
    }
    return valid.at(-1) ?? null;
}

export function clamp(x, min, max) {
    return Math.max(Math.min(x, max), min)
}

export function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}