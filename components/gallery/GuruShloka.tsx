'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { guruPhotos } from '@/data/guru-photos';
import styles from './GuruShloka.module.css';

export type CarouselMedia = { src: string; position?: string; video?: boolean };

export function GuruCarousel({ media, label, id, children, onPhotoOpen, suspended = false }: {
  media: readonly CarouselMedia[];
  label: string;
  id?: string;
  children?: ReactNode;
  onPhotoOpen?: (src: string) => void;
  suspended?: boolean;
}) {
  const { language } = useLanguage();
  const [paused, setPaused] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<HTMLVideoElement | null>(null);
  const [visible, setVisible] = useState<ReadonlySet<number>>(new Set([0, 1, 2]));
  const viewport = useRef<HTMLDivElement>(null);
  const interactive = Boolean(onPhotoOpen);
  const slide = media.length > 1;
  // Three duplicate panels make the final view identical to the initial view.
  const panels = slide ? [...media, ...Array.from({ length: 3 }, (_, index) => media[index % media.length])] : Array.from({ length: 3 }, () => media[0]);
  const isPaused = paused || suspended || playingVideo !== null;

  useEffect(() => {
    if (!interactive || !viewport.current) return;
    const observer = new IntersectionObserver(entries => {
      setVisible(previous => {
        const next = new Set(previous);
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (entry.intersectionRatio >= .5) next.add(index);
          else next.delete(index);
        }
        return next;
      });
    }, { root: viewport.current, threshold: .5 });
    viewport.current.querySelectorAll('[data-index]').forEach(panel => observer.observe(panel));
    return () => observer.disconnect();
  }, [interactive, panels.length]);

  if (!media.length) return null;

  return (
    <section id={id} className={styles.section} data-plain={interactive || undefined} aria-label={label}>
      <div ref={viewport} className={styles.background} aria-hidden={!interactive || undefined}>
        <div className={styles.track} data-variable-length={interactive && slide || undefined}
          style={{ animationPlayState: isPaused || !slide ? 'paused' : 'running', '--carousel-length': media.length, '--carousel-duration': `${media.length * 4.5}s` } as CSSProperties}>
          {panels.map(({ src, position, video }, index) => {
            const photo = video ? null : <Image src={src} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 33.34vw" style={{ objectPosition: position }} />;
            const number = index % media.length + 1;
            return <div className={styles.panel} data-index={interactive ? index : undefined} key={`${src}-${index}`} inert={interactive && !visible.has(index)}>
              {video ? (
                <video src={src} className={styles.video} controls playsInline muted preload="metadata"
                  aria-label={(language === 'hi' ? 'वीडियो ' : 'Video ') + number}
                  onPlay={event => setPlayingVideo(event.currentTarget)}
                  onPause={() => setPlayingVideo(null)} onEnded={() => setPlayingVideo(null)} />
              ) : onPhotoOpen ? (
                <button type="button" className={styles.preview} onClick={() => onPhotoOpen(src)}
                  aria-label={(language === 'hi' ? 'चित्र ' : 'Photograph ') + number}>{photo}</button>
              ) : photo}
            </div>;
          })}
        </div>
      </div>
      {children && <><div className={styles.overlay} aria-hidden="true" />{children}</>}
      {slide && <button className={styles.pause} type="button" onClick={() => {
        if (playingVideo) playingVideo.pause();
        setPaused(!isPaused);
      }} aria-label={language === 'hi' ? (isPaused ? 'चित्रमाला चलाएँ' : 'चित्रमाला रोकें') : (isPaused ? 'Resume photo slideshow' : 'Pause photo slideshow')}>
        {isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>}
    </section>
  );
}

export function GuruShloka() {
  const { language } = useLanguage();
  return (
    <GuruCarousel media={guruPhotos} label={language === 'hi' ? 'गुरु वंदना' : 'Reverence to the Guru'}>
      <div className={styles.verse}>
        <span lang="sa" aria-hidden="true">ॐ</span>
        <p lang="sa">गुरुर्ब्रह्मा गुरुर्विष्णुर्गुरुर्देवो महेश्वरः।<br />गुरुः साक्षात् परब्रह्म तस्मै श्रीगुरवे नमः॥</p>
      </div>
    </GuruCarousel>
  );
}
