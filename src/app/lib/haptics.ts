// lib/haptics.ts

export const haptics = {
  light: () => {
    if ('vibrate' in globalThis.navigator) {
      globalThis.navigator.vibrate(10);
    }
  },
  medium: () => {
    if ('vibrate' in globalThis.navigator) {
      globalThis.navigator.vibrate(25);
    }
  },
  // Added the missing 'heavy' method
  heavy: () => {
    if ('vibrate' in globalThis.navigator) {
      globalThis.navigator.vibrate([40, 20, 40]);
    }
  },
  success: () => {
    if ('vibrate' in globalThis.navigator) {
      globalThis.navigator.vibrate([10, 30, 10, 30]);
    }
  },
  error: () => {
    if ('vibrate' in globalThis.navigator) {
      globalThis.navigator.vibrate([50, 100, 50, 100]);
    }
  }
};