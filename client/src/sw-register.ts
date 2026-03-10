// ─── SALES IQ 360 — Service Worker Registration Scaffold ─────────────────────
// Registers the service worker for PWA capabilities.
// Currently a scaffold — enable caching strategies when ready for production.
// ──────────────────────────────────────────────────────────────────────────────

export function registerServiceWorker() {
    if ('serviceWorker' in navigator && (import.meta as any).env?.PROD) {
        window.addEventListener('load', async () => {
            try {
                const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
                console.log('[SalesIQ] SW registered:', reg.scope);

                // Listen for updates
                reg.addEventListener('updatefound', () => {
                    const newWorker = reg.installing;
                    if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'activated') {
                                console.log('[SalesIQ] New version available — refresh to update');
                            }
                        });
                    }
                });
            } catch (err) {
                console.warn('[SalesIQ] SW registration failed:', err);
            }
        });
    }
}

// ─── Push Notification Readiness ─────────────────────────────────────────────
export async function requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) return false;
    const permission = await Notification.requestPermission();
    return permission === 'granted';
}

export function canUsePushNotifications(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window;
}
