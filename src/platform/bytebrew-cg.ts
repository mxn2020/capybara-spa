type Brew = typeof import("bytebrew-web-sdk").ByteBrew;

let brew: Brew | null = null;
let enabled = false;
const queue: Array<[string, Record<string, string | number>]> = [];

export function bootByteBrew(version: string): void {
  const id = String(import.meta.env.VITE_BYTEBREW_GAME_ID ?? "").trim();
  const key = String(import.meta.env.VITE_BYTEBREW_SDK_KEY ?? "").trim();
  if (!id || !key) {
    return;
  }
  enabled = true;
  import("bytebrew-web-sdk")
    .then((mod) => {
      brew = mod.ByteBrew;
      brew.initializeByteBrew(id, key, version);
      for (const [name, props] of queue.splice(0)) {
        emit(name, props);
      }
    })
    .catch(() => {
      enabled = false;
      queue.length = 0;
    });
}

export function sendByteBrew(name: string, props: Record<string, string | number>): void {
  if (!enabled) {
    return;
  }
  if (!brew) {
    if (queue.length < 40) {
      queue.push([name, props]);
    }
    return;
  }
  emit(name, props);
}

function emit(name: string, props: Record<string, string | number>): void {
  try {
    brew?.newCustomEvent(name, props);
  } catch {
    return;
  }
}
