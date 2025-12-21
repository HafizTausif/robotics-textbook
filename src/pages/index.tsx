import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Chatbot from '@site/src/components/Chatbot';

import styles from './index.module.css';

function HomepageHero() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className={clsx('hero__title', styles.heroTitle)}>
          {"Physical-Ai Textbook"}
        </Heading>
        <p className={clsx('hero__subtitle', styles.heroSubtitle)}>
          Created by Hafiz M Tausif
        </p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/docs/Foundations/intro-physical-ai">
            Start Learning
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title}`}
      description="Robotics Textbook homepage">
      <HomepageHero />
      <main>
        {/* Other main content can go here if needed */}
      </main>
      <Chatbot />
    </Layout>
  );
}
