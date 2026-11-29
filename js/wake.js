// Keeps the screen on while the timer runs.
export function createWakeLock() {
  let lock = null;
  async function request() {
    try {
      if ('wakeLock' in navigator && !lock) {
        lock = await navigator.wakeLock.request('screen');
        lock.addEventListener('release', () => { lock = null; });
      }
    } catch { /* refused: the screen may sleep */ }
  }
  function release() {
    try { if (lock) lock.release(); } catch { /* ignore */ }
    lock = null;
  }
  return { request, release };
}
