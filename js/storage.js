// localStorage that never throws (private browsing, blocked storage).
export function safeStorage(backend) {
  return {
    getItem(key) { try { return backend.getItem(key); } catch { return null; } },
    setItem(key, value) { try { backend.setItem(key, value); } catch { /* ignore */ } },
    removeItem(key) { try { backend.removeItem(key); } catch { /* ignore */ } },
  };
}
