// lib/notifications.ts

export const requestNotificationPermission = async (): Promise<boolean> => {
  // Use globalThis instead of window for Deno compliance
  if (!('Notification' in globalThis)) {
    console.log('This browser does not support notifications');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

// Helper to show notification via Service Worker (Better for PWA)
const showNotification = async (title: string, options: NotificationOptions) => {
  if (Notification.permission === 'granted' && 'serviceWorker' in globalThis.navigator) {
    const registration = await globalThis.navigator.serviceWorker.ready;
    registration.showNotification(title, {
      ...options,
      icon: '/logo.svg', // Use your high-res SVG
      badge: '/logo.svg',
    });
  }
};

export const notifyFastComplete = (hours: number) => {
  showNotification('🎉 Fasting Complete!', {
    body: `Congratulations! You've completed your ${hours}-hour fast.`,
    tag: 'fast-complete',
    requireInteraction: true,
  });
};

export const notifyFastReminder = (hoursLeft: number) => {
  showNotification('⏰ Fasting Reminder', {
    body: `${hoursLeft} hours left in your fast. Keep going!`,
    tag: 'fast-reminder',
  });
};