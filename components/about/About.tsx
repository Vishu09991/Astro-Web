'use client';
import {useLanguage} from '@/components/i18n/LanguageProvider';
import Image from 'next/image';
import {ArrowDown,ArrowUp,ArrowUpRight,Flower2} from 'lucide-react';
import {useRef,useState} from 'react';
import {about} from '@/data/translations/about';
import {site} from '@/data/site';
import {Language} from '@/data/services';
import {LanguageToggle} from '@/components/ui/LanguageToggle';
import styles from './About.module.css';
export function About({language, onLanguage}: {language: Language; onLanguage: (language: Language) => void}) {
  const {t} = useLanguage();
  const biography = about[language];
  const [introduction, education, ...services] = biography.paragraphs;
  const [educationPreview, educationRemainder] = education.split(/ (?=His spiritual journey|वेदमूर्ति)/, 2);
  const [expanded, setExpanded] = useState(false);
  const journey = useRef<HTMLElement>(null);
  const ToggleArrow = expanded ? ArrowUp : ArrowDown;

  function toggleBiography() {
    setExpanded(!expanded);
    const section = journey.current;
    if (expanded && section && section.getBoundingClientRect().top < 0) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
    }
  }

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
        <div className={styles.biography} data-expanded={expanded}>
          <section className={styles.subsection}>
            <h3>{biography.headings[0]}</h3>
            <p>{introduction}</p>
          </section>
          <section className={`${styles.subsection} ${styles.journey}`} ref={journey}>
            <h3>{biography.headings[1]}</h3>
            <p>
              <span className={styles.preview}>{educationPreview}</span>
              {educationRemainder && <span className={styles.reveal} id="about-education-remainder">
                <span className={styles.revealContent}>{' '}{educationRemainder}</span>
              </span>}
            </p>
          </section>
          <div className={`${styles.reveal} ${styles.remaining}`} id="about-biography-remainder">
            <div className={styles.revealContent}>
              <section className={styles.subsection}>
                <h3>{biography.headings[2]}</h3>
                {services.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </section>
              <blockquote className={styles.quote}>“{biography.quote}”</blockquote>
              <p className={styles.motto}>{biography.motto}</p>
              <a className="text-link" href="#contact">{biography.link} <ArrowUpRight size={18}/></a>
            </div>
          </div>
          <button type="button" className={styles.toggle} onClick={toggleBiography}
            aria-expanded={expanded}
            aria-controls={educationRemainder ? 'about-education-remainder about-biography-remainder' : 'about-biography-remainder'}>
            {language === 'hi' ? (expanded ? 'कम दिखाएँ' : 'और पढ़ें') : (expanded ? 'Read Less' : 'Read More')}
            <ToggleArrow size={16} aria-hidden="true"/>
          </button>
        </div>
      </div>
    </section>
  );
}
