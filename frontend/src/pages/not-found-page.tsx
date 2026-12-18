import { Link } from 'react-router';
import { usePageMeta } from '@/hooks/use-page-meta';
import styles from './not-found-page.module.css';

export default function NotFoundPage() {
    usePageMeta('404 - Page Not Found | Quiz Gm', "The page you're looking for doesn't exist or has been moved.");
    return (
        <div className={`${styles.root} contents`}>
            <div className={styles.errorPage}>
                <div className={styles.errorCard}>
                    <h1 className={styles.errorNumber}>404</h1>
                    <h2 className={styles.errorTitle}>Path Not Found</h2>
                    <p className={styles.errorSubtitle}>The page you're looking for doesn't exist or has been moved.</p>
                    <Link to="/" className={styles.btnPrimaryLg}>
                        Go Back Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
