import { useEffect } from 'react';
import { AboutContent } from './about/AboutContent.tsx';
import { PageHero } from './PageHero.tsx';
import { SiteLayout } from './SiteLayout.tsx';

export function AboutPage(): React.JSX.Element {
  useEffect(() => {
    document.title = 'About — North Florida Wavemakers';
  }, []);
  return (
    <SiteLayout current="about">
      <PageHero lead="Who we are, what we run, and answers to common questions." title="About" />
      <AboutContent />
    </SiteLayout>
  );
}
