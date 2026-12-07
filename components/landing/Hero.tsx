'use client';
import {useLanguage} from '@/components/i18n/LanguageProvider';
import {site} from '@/data/site';
import {whatsappUrl} from '@/lib/contact';
import Image from 'next/image';
import { GaneshaMandala } from './GaneshaMandala';
import { ServicesMarquee } from './ServicesMarquee';
import {MessageCircle,ArrowDown} from 'lucide-react';
import styles from './HeroArtwork.module.css';

const heroArtwork = '/images/ganesha-hero-refined-diya.webp';
const heroArtworkSizes = '(max-width: 600px) 92vw, (min-width: 1200px) 480px, 48vw';

export function Hero(){const {t:tr,language}=useLanguage();const whatsapp=whatsappUrl(site.whatsapp,'','',language);return <><section id="home" className="hero shell"><div className="hero-copy"><h1>{tr("Ancient Vedic")} {tr("Wisdom for a")} <em>{tr("Harmonious Life.")}</em></h1><p>{language==='hi'?'श्री पराशर गुरुजी से वैदिक ज्योतिष और वास्तु शास्त्र पर परामर्श लें, या किसी पूजा और संस्कार की योजना बनाएँ।':'Consult Shri Parashar Guruji on Vedic Astrology and Vastu Shastra, or speak with him about arranging a puja or ceremony.'}</p><div className="hero-actions"><a className="button" href="#contact">{tr("Book a Consultation")}<ArrowUpRightIcon/></a>{whatsapp&&<a className="button secondary" href={whatsapp} target="_blank" rel="noopener noreferrer">{language==='hi'?'WhatsApp पर संपर्क करें':'Contact on WhatsApp'}<MessageCircle size={17}/></a>}</div></div><div className="hero-visual"><div className="hero-image">
  <GaneshaMandala/>
  <div className={styles.artwork}>
    <div className={styles.composition}>
      <Image className={styles.idol} src={heroArtwork} alt={language === 'hi' ? 'भगवान गणेश की पीतल प्रतिमा और जलता हुआ दीपक' : 'Brass statue of Lord Ganesha with a lit diya'}
        fill preload sizes={heroArtworkSizes}/>
      <Image className={styles.diya} src={heroArtwork} alt="" fill loading="eager" sizes={heroArtworkSizes}/>
      <svg className={styles.flame} viewBox="0 0 28 60" aria-hidden="true">
        <defs>
          <linearGradient id="hero-diya-flame" x2="0" y2="1">
            <stop stopColor="#ed9b42"/>
            <stop offset=".55" stopColor="#ffbf5e"/>
            <stop offset=".86" stopColor="#ef963c"/>
            <stop offset="1" stopColor="#a36a57"/>
          </linearGradient>
          <linearGradient id="hero-diya-core" x2="0" y2="1">
            <stop stopColor="#ffe8a8" stopOpacity=".35"/>
            <stop offset=".65" stopColor="#fffbe5"/>
            <stop offset="1" stopColor="#ffe29a" stopOpacity=".8"/>
          </linearGradient>
        </defs>
        <path fill="url(#hero-diya-flame)" d="M14.7 1C14.8 15.5 27 30 27 42.8C27 52.8 20.5 59.5 14 60C7.4 59.5 1 53 1 42.8C1 30.6 13.7 14.1 14.7 1Z"/>
        <path fill="url(#hero-diya-core)" d="M14.4 21C16.2 31.8 23 40.3 23 47C23 52.8 18.9 57.2 14 57.8C9.1 57.2 5 52.8 5 47C5 40.3 12.3 31.5 14.4 21Z"/>
      </svg>
    </div>
  </div>
</div><div className="hero-verse"><span lang="sa">तमसो मा ज्योतिर्गमय।</span><small>{tr("FROM DARKNESS, LEAD ME TO LIGHT")}</small></div></div><a className="scroll-note" href="#about"><ArrowDown size={18} aria-hidden="true"/> {tr("About")}</a></section><ServicesMarquee/></>;}
function ArrowUpRightIcon(){return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>;}

