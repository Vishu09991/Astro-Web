'use client';

import { useLanguage } from '@/components/i18n/LanguageProvider';
import { Yantra } from '@/components/ui/Yantra';
import { site } from '@/data/site';
import { sectionLinks } from './sectionLinks';
import styles from './Footer.module.css';

export function Footer() {
  const { t, language } = useLanguage();
  const hi = language === 'hi';

  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.main}`}>
        <a href="#home" className={`brand ${styles.brand}`} aria-label={t('Shri Parashar Guruji home')}>
          <Yantra /><span>{t('Shri Parashar Guruji')}</span>
        </a>
        <nav aria-labelledby="footer-navigation">
          <h2 id="footer-navigation">{hi ? 'प्रमुख अनुभाग' : 'Explore the site'}</h2>
          <ul className={styles.links}>
            {sectionLinks.slice(1).map(([name, id]) =>
              <li key={id}><a href={'#' + id}>{id === 'contact' ? (hi ? 'संपर्क एवं परामर्श' : 'Contact & Consultation') : t(name)}</a></li>)}
          </ul>
        </nav>
      </div>
      <div className={`shell ${styles.bottom}`}>
        <span>© {new Date().getFullYear()} {t('Shri Parashar Guruji. All rights reserved.')}</span>
        {site.socialLinks.length > 0 && <nav className={styles.attribution} aria-label={hi ? 'सोशल मीडिया' : 'Social media'}>
          {site.socialLinks.map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
        </nav>}
        <div className={styles.attribution}>
          <span>{hi ? 'पंचांग' : 'Panchang'} · <a href="https://shubh.live" target="_blank" rel="noreferrer">ShubhAI</a></span>
          <span>{hi ? 'शहरों की खोज' : 'City search'} · <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
            {' / '}<a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a></span>
        </div>
      </div>
    </footer>
  );
}
