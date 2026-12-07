'use client';

import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type TouchEvent } from 'react';
import galleryPaths from '@/data/gallery-images.json';
import { GuruCarousel } from './GuruShloka';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import styles from './Gallery.module.css';

const wrap = (index: number, length: number) => ((index % length) + length) % length;
function useSwipe(move: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const handlers = {
    onTouchStart: (event: TouchEvent) => {
      const finger = event.touches[0];
      start.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
    },
    onTouchCancel: () => { start.current = null; },
    onTouchEnd: (event: TouchEvent) => {
      const origin = start.current;
      start.current = null;
      if (!origin || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - origin.x;
      const dy = event.changedTouches[0].clientY - origin.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        move(dx < 0 ? 1 : -1);
      }
    },
  };
  return handlers;
}

function Lightbox({ images, initial, close }: { images: string[]; initial: number; close: () => void }) {
  const { t, language } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initial);
  const step = (delta: number) => setIndex(value => wrap(value + delta, images.length));
  const swipeHandlers = useSwipe(step);
  useEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  const label = language === 'hi' ? 'चित्र' : 'Photograph';
  return <dialog ref={ref} className={styles.lightbox} aria-label={label}
    onCancel={event => { event.preventDefault(); close(); }}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
    <div className={styles.lightboxImage} {...swipeHandlers}>
      <Image src={images[index]} alt={label + ' ' + (index + 1)} fill unoptimized loading="eager" draggable={false} />
    </div>
    <button type="button" autoFocus className={styles.close} onClick={close} aria-label={t('Close dialog')}><X /></button>
    {images.length > 1 && <>
      <button type="button" className={styles.previous} onClick={() => step(-1)} aria-label={t('Previous photograph')}><ChevronLeft /></button>
      <button type="button" className={styles.next} onClick={() => step(1)} aria-label={t('Next photograph')}><ChevronRight /></button>
    </>}
  </dialog>;
}

const media = galleryPaths.map(src => ({ src, position: 'center 42%', video: /\.(mp4|webm|ogv)$/i.test(src) }));
const photos = media.filter(item => !item.video).map(item => item.src);

export function Gallery() {
  const { language } = useLanguage();
  const [selected, setSelected] = useState<number | null>(null);
  const heading = language === 'hi' ? 'चित्र दीर्घा' : 'Gallery';

  return <section id="gallery" aria-labelledby="gallery-heading" className={styles.gallery}>
    <div className={styles.heading}>
      <h2 id="gallery-heading">{heading}</h2>
    </div>
    <GuruCarousel media={media} label={language === 'hi' ? 'चित्रमाला' : 'Photo gallery'}
      onPhotoOpen={src => setSelected(photos.indexOf(src))} suspended={selected !== null} />
    {selected !== null && <Lightbox images={photos} initial={selected} close={() => setSelected(null)} />}
  </section>;
}
