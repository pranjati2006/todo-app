// Wraps the browser Notification API. Falls back silently to in-app
// toasts (handled by the caller) when permission isn't granted.

export const requestPermission = async () => {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.requestPermission();
};

export const fireBrowserNotification = (title, body) => {
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: undefined,
        tag: title,
      });
    } catch (err) {
      // Some browsers (mobile Safari) don't support the constructor; ignore.
      console.warn('Could not show browser notification', err);
    }
  }
};
