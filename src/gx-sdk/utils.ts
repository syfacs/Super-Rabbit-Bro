export function callToAsync(callable: CallableFunction, ...args: any[]) {
  (async () => {
    await callable(...args);
  })();
}

export async function updateLeaderboard(
  username: string,
  score: number,
  coinsCollected: number,
  level: number,
  time: EpochTimeStamp,
) {
  try {
    await fetch("http://localhost:8000/leaderboard/update", {
      method: "post",
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username,
        score: score,
        coins: coinsCollected,
        time: time,
        level: level,
      }),
    }).then(async (r) => {
      if (r.ok != true) {
        throw new Error("");
      }
    });
  } catch (_) {
    alert("Faild to update leaderboard! Your score will not be saved!");
  }
}