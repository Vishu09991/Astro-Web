'use client';
import {useLanguage} from '@/components/i18n/LanguageProvider';
import Image from 'next/image';
import {ArrowUpRight,Flower2} from 'lucide-react';
import {about} from '@/data/translations/about';
import {site} from '@/data/site';
import {Language} from '@/data/services';
import {LanguageToggle} from '@/components/ui/LanguageToggle';
import styles from './About.module.css';
export function About({language, onLanguage}: {language: Language; onLanguage: (language: Language) => void}) {
  const {t} = useLanguage();
  const biography = about[language];
  const [introduction, education, ...services] = biography.paragraphs;
  const sections = [[introduction], [education], services];

  return (
    <section id="about" className={`section ${styles.about}`} lang={language} aria-labelledby="about-title">
      <header className={styles.header}>
        <h2 id="about-title">{biography.intro}</h2>
        <p className={styles.role}>{biography.role}</p>
        <div className={styles.language}>
          <LanguageToggle value={language} onChange={onLanguage}/>
        </div>
      </header>
      <div className={styles.columns}>
        <figure className={styles.portrait}>
          <div className={styles.frame}>
            {site.portrait ? (
              <Image src={site.portrait} alt={t('Shri Parashar Guruji')} fill sizes="(max-width: 600px) 92vw, (max-width: 860px) 540px, (min-width: 1344px) 480px, 37vw"/>
            ) : (
              <div className="portrait-placeholder"><Flower2 size={68} strokeWidth={.7}/><span lang="hi">श्री पराशर गुरुजी</span></div>
            )}
          </div>
          <figcaption lang="sa">श्रीगुरवे नमः</figcaption>
        </figure>
        <div className={styles.biography}>
          {sections.map((paragraphs, index) => (
            <section className={styles.subsection} key={biography.headings[index]}>
              <h3>{biography.headings[index]}</h3>
              {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </section>
          ))}
          <blockquote className={styles.quote}>“{biography.quote}”</blockquote>
          <p className={styles.motto}>{biography.motto}</p>
          <a className="text-link" href="#contact">{biography.link} <ArrowUpRight size={18}/></a>
        </div>
      </div>
    </section>
  );
}
