import { Gauge, Wifi, WifiOff, X } from 'lucide-react';
import { dismissSlow, useConnection } from '@/hooks/use-connection';
import styles from './network-banner.module.css';

/**
 * A slim bar at the top of the screen. Offline: stays until the connection is back.
 * Back online: shows for a moment, then slides away. Slow: shows briefly and can be closed.
 */
export function NetworkBanner() {
    const { online, recovered, slow } = useConnection();

    if (!online) {
        return (
            <div role="status" aria-live="polite" className={`${styles.banner} ${styles.offline}`}>
                <WifiOff className={styles.icon} aria-hidden="true" />
                <span>You're offline. Your progress is saved and will sync when you reconnect.</span>
            </div>
        );
    }
    if (recovered) {
        return (
            <div role="status" aria-live="polite" className={`${styles.banner} ${styles.back} ${styles.leaving}`}>
                <Wifi className={styles.icon} aria-hidden="true" />
                <span>Back online</span>
            </div>
        );
    }
    if (slow) {
        return (
            <div role="status" aria-live="polite" className={`${styles.banner} ${styles.slow}`}>
                <Gauge className={styles.icon} aria-hidden="true" />
                <span>Slow connection. Pages may take a moment.</span>
                <button type="button" className={styles.close} aria-label="Hide" onClick={dismissSlow}>
                    <X className={styles.icon} />
                </button>
            </div>
        );
    }
    return null;
}
