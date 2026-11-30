import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach } from 'vitest';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof globalThis.requestAnimationFrame !== 'function') {
  globalThis.requestAnimationFrame = (cb: FrameRequestCallback) =>
    setTimeout(() => cb(Date.now()), 16) as unknown as number;
}
if (typeof globalThis.cancelAnimationFrame !== 'function') {
  globalThis.cancelAnimationFrame = (id: number) => clearTimeout(id);
}

afterEach(() => {
  for (const trigger of ScrollTrigger.getAll()) {
    trigger.kill();
  }
});

afterAll(() => {
  ScrollTrigger.killAll(false);
});

const memoryStore = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: (key: string) => memoryStore.get(key) ?? null,
    setItem: (key: string, val: string) => {
      memoryStore.set(key, val);
    },
    removeItem: (key: string) => {
      memoryStore.delete(key);
    },
    clear: () => {
      memoryStore.clear();
    },
  },
  configurable: true,
});
