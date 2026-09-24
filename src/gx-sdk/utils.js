export const LeaderboardURL = "https://backendsrbapigateway.guoxin.win/leaderboard";
export function callToAsync(callable, ...args) {
    (async () => {
        await callable(...args);
    })();
}
export async function updateLeaderboard(username, score, coinsCollected, level, health, time) {
    try {
        if (health == 0) return;
        await fetch(LeaderboardURL + "/update", {
            method: "post",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                score: score,
                coins: coinsCollected,
                time: time,
                health: health,
                level: level,
            }),
        }).then(async (r) => {
            if (r.ok != true) {
                throw new Error("");
            }
        });
    }
    catch (_) {
        console.error("Failed to update leaderboard");
    }
}
export function randomChance(min, max) {
    return Math.floor(Math.random() * (Math.floor(max) - Math.ceil(min) + 1)) + Math.ceil(min);
}
