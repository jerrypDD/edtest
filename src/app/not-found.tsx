import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import styles from './not-found.module.css';

export default function NotFound() {
	return (
		<section className={`section ${styles.wrap}`}>
			<div className="container container--narrow">
				<h1 className="heading-2">Page not found</h1>
				<p className={styles.text}>The page you are looking for doesn&apos;t exist or has been moved.</p>
				<Button href="/" label="Back home" />
				<p className={styles.small}>
					<Link href="/press">Press releases</Link>
				</p>
			</div>
		</section>
	);
}
